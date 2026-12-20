import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  createBushCluster,
  createCartoonCloud,
  createGeometryCache,
  createGoldCoin,
  createGuardrailSection,
  createLampPost,
  createMountainBackdrop,
  createObstacleCar,
  createOverheadGantry,
  createPineTree,
  createRacingDriver,
  createRallyCar,
  createRockCluster,
  createRollingSideHill,
  createRoundTree,
  createSharedMaterials,
  createSkyDome,
  createSunGroup,
  type DriverRig,
  type GeometryCache,
  type GoldCoinRig,
  type ObstacleCarRig,
  type RallyCarRig,
  type SharedMaterials,
  type SkyDomeRig,
  type SunRig,
} from './builders';
import {
  CAMERA_PRESETS,
  DAY_SUNSET_KEYFRAMES,
  GAME_CONFIG,
  OBSTACLE_CAR_COLORS,
  SKY_MOODS,
  WORLD,
  type CameraPresetId,
  type SkyMoodId,
  type SkyMoodPalette,
} from './constants';
import { CAR_CATALOG, getCarById, type CarSpec } from '../game/cars';
import {
  DEFAULT_CUSTOMIZATION,
  getWrapById,
  type CarCustomization,
} from '../game/customization';
import { DEFAULT_DRIVER_GEAR, type DriverGear } from '../game/driver';
import { getMapById, type MapId, type MapSpec } from '../game/maps';
import type { RemotePlayer } from '../game/onlineClient';
import { createProceduralTextures, type ProceduralTextureSet } from './textures';

export type AppMode = 'menu' | 'garage' | 'racing';

export interface HudSnapshot {
  speedKmh: number;
  distanceKm: number;
  score: number;
  coins: number;
  money: number;
  lives: number;
  gameOver: boolean;
  phaseLabel: string;
  hitFlash: boolean;
  isBoosting: boolean;
  carX: number;
}

export interface EngineCallbacks {
  onHudUpdate?: (snapshot: HudSnapshot) => void;
  onContextLost?: (lost: boolean) => void;
  onSpeedChange?: (speedKmh: number) => void;
}

interface CloudEntry {
  group: THREE.Group;
  speedX: number;
  baseY: number;
  bobPhase: number;
  bobAmp: number;
  spanX: number;
}

interface ObstacleEntry {
  rig: ObstacleCarRig;
  active: boolean;
  x: number;
  z: number;
  ownSpeedMps: number;
  passedPlayer: boolean;
  hit: boolean;
}

interface CoinEntry {
  rig: GoldCoinRig;
  active: boolean;
  x: number;
  z: number;
  phase: number;
}

interface SparkParticle {
  mesh: THREE.Mesh;
  vel: THREE.Vector3;
  life: number;
  maxLife: number;
}

// Pre-allocated math helpers (zero GC inside animation loop)
const _targetPos = new THREE.Vector3();
const _targetLook = new THREE.Vector3();
const _currentLook = new THREE.Vector3();
const _colorA = new THREE.Color();
const _colorB = new THREE.Color();

function makeRng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (1664525 * s + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function detectSoftwareWebGL(): boolean {
  try {
    const probe = document.createElement('canvas');
    const gl = probe.getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export class EndlessHighwayEngine {
  private container: HTMLElement;
  private callbacks: EngineCallbacks;
  private isSoftwareGl: boolean;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private controls: OrbitControls;

  private textures: ProceduralTextureSet;
  private mats: SharedMaterials;
  private geos: GeometryCache;
  private skyDome: SkyDomeRig;
  private sunRig: SunRig;
  private mountainBackdrop: { group: THREE.Group; dispose: () => void };
  private carRig: RallyCarRig;

  private sunLight: THREE.DirectionalLight;
  private hemiLight: THREE.HemisphereLight;
  private rimLight: THREE.DirectionalLight;
  private fog: THREE.Fog;

  private roadMaterial: THREE.MeshStandardMaterial;
  private grassMaterial: THREE.MeshStandardMaterial;
  private shoulderMaterial: THREE.MeshStandardMaterial;
  private curbMaterial: THREE.MeshStandardMaterial;

  private chunks: THREE.Group[] = [];
  private clouds: CloudEntry[] = [];
  private obstacles: ObstacleEntry[] = [];
  private coinsPool: CoinEntry[] = [];
  private sparks: SparkParticle[] = [];
  private sparkGeo: THREE.OctahedronGeometry;
  private sparkMatYellow: THREE.MeshBasicMaterial;
  private sparkMatCoral: THREE.MeshBasicMaterial;
  private sparkMatGold: THREE.MeshBasicMaterial;
  private extraDisposables: Array<{ dispose: () => void }> = [];

  // Simulation state
  private appMode: AppMode = 'menu';
  private activeCarSpec: CarSpec = CAR_CATALOG[0];
  private playing = true;
  private targetSpeedKmh: number = WORLD.defaultSpeedKmh;
  private currentSpeedKmh: number = WORLD.defaultSpeedKmh;
  private distanceMeters = 0;
  private showCar = true;
  private cameraPreset: CameraPresetId = 'chase';
  private skyMood: SkyMoodId = 'day';
  private autoDayCycle = true;
  private dayCycleTime = 0;
  private activePhaseLabel = 'Blue Sky';
  private cameraTransitionActive = false;

  // Game / Collision / Rewards state
  private score = 0;
  private coinsCollected = 0;
  private lives: number = CAR_CATALOG[0].maxLives;
  private gameOver = false;
  private invulnTimer = 0;
  private hitFlashTimer = 0;
  private shakeIntensity = 0;
  private shakeTimer = 0;
  private spawnTimer = 1.4;
  private coinSpawnTimer = 0.8;
  private spawnCount = 0;

  // Steering input & driving feel
  private steerInput = 0; // -1 left, +1 right
  private steeringSensitivity = 1.0; // 0.5x to 2.0x user tuning
  private carX: number = WORLD.laneOffset; // start in right lane so center line shines!
  private carVelX = 0;
  private carRoll = 0;
  private carYaw = 0;
  private carPitch = 0;
  private isAccelerating = false;
  private isBraking = false;
  private isBoosting = false;

  // Loop & timing
  private frameId = 0;
  private lastTimeMs = 0;
  private elapsedSec = 0;
  private lastHudEmitMs = 0;
  private disposed = false;

  // Bound event listeners
  private onResizeBound: () => void;
  private onKeyDownBound: (e: KeyboardEvent) => void;
  private onKeyUpBound: (e: KeyboardEvent) => void;
  private onContextLostBound: (e: Event) => void;
  private onContextRestoredBound: () => void;

  private heldKeys = new Set<string>();
  private touchSteer = 0;
  private touchPedal: -1 | 0 | 1 = 0;
  private touchBoost = false;
  private activeCustomization: CarCustomization = { ...DEFAULT_CUSTOMIZATION };
  private activeDriverGear: DriverGear = { ...DEFAULT_DRIVER_GEAR };
  private garageFocus: 'car' | 'driver' = 'car';
  private standingDriverRig: DriverRig | null = null;
  private nitroPreviewTimer = 0;
  private activeMap: MapSpec = getMapById('meadow');
  private remoteRigs = new Map<
    string,
    { rig: RallyCarRig; carId: string; customKey: string; state: RemotePlayer; smoothX: number; smoothZ: number }
  >();

  constructor(container: HTMLElement, callbacks: EngineCallbacks = {}) {
    this.container = container;
    this.callbacks = callbacks;
    this.isSoftwareGl = detectSoftwareWebGL();

    const width = Math.max(container.clientWidth, 1);
    const height = Math.max(container.clientHeight, 1);

    // Renderer configured for crisp cartoon PBR color & software WebGL safety
    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      powerPreference: 'high-performance',
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = SKY_MOODS.day.exposure;
    this.renderer.setPixelRatio(
      this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2),
    );
    this.renderer.setSize(width, height);
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.domElement.style.display = 'block';
    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';
    this.container.appendChild(this.renderer.domElement);

    // Scene + matching bright blue horizon fog
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(SKY_MOODS.day.horizon);
    this.fog = new THREE.Fog(
      SKY_MOODS.day.fogColor,
      SKY_MOODS.day.fogNear,
      SKY_MOODS.day.fogFar,
    );
    this.scene.fog = this.fog;

    // Mandatory procedural RoomEnvironment for lively chrome/glass/clearcoat reflections
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    const envTarget = pmrem.fromScene(new RoomEnvironment(), 0.04);
    this.scene.environment = envTarget.texture;
    this.extraDisposables.push(envTarget);
    pmrem.dispose();

    // Camera starting at iconic Chase view overlooking the highway & mountains
    const startPreset = CAMERA_PRESETS.chase;
    this.camera = new THREE.PerspectiveCamera(
      startPreset.fov,
      width / height,
      0.5,
      800,
    );
    this.camera.position.set(...startPreset.position);
    _currentLook.set(...startPreset.target);
    this.camera.lookAt(_currentLook);

    // OrbitControls enabled only in 'orbit' mode
    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enabled = false;
    this.controls.enableDamping = !this.isSoftwareGl;
    this.controls.dampingFactor = 0.07;
    this.controls.maxPolarAngle = Math.PI * 0.47;
    this.controls.minDistance = 6;
    this.controls.maxDistance = 110;
    this.controls.target.set(...CAMERA_PRESETS.orbit.target);
    this.controls.addEventListener('start', () => {
      this.cameraTransitionActive = false;
    });

    // Warm/cool balanced outdoor cartoon daylight rig
    this.hemiLight = new THREE.HemisphereLight(
      SKY_MOODS.day.hemiSky,
      SKY_MOODS.day.hemiGround,
      SKY_MOODS.day.hemiIntensity,
    );
    this.scene.add(this.hemiLight);

    this.sunLight = new THREE.DirectionalLight(
      SKY_MOODS.day.sunColor,
      SKY_MOODS.day.sunIntensity,
    );
    this.sunLight.position.set(...SKY_MOODS.day.sunPosition);
    this.sunLight.castShadow = !this.isSoftwareGl;
    this.sunLight.shadow.mapSize.width = 2048;
    this.sunLight.shadow.mapSize.height = 2048;
    this.sunLight.shadow.camera.near = 20;
    this.sunLight.shadow.camera.far = 300;
    this.sunLight.shadow.camera.left = -42;
    this.sunLight.shadow.camera.right = 42;
    this.sunLight.shadow.camera.top = 75;
    this.sunLight.shadow.camera.bottom = -45;
    this.sunLight.shadow.bias = -0.0005;
    this.sunLight.shadow.normalBias = 0.035;
    this.sunLight.target.position.set(0, 0, -25);
    this.scene.add(this.sunLight);
    this.scene.add(this.sunLight.target);

    this.rimLight = new THREE.DirectionalLight(
      SKY_MOODS.day.rimColor,
      SKY_MOODS.day.rimIntensity,
    );
    this.rimLight.position.set(-45, 22, 40);
    this.scene.add(this.rimLight);

    // Procedural textures & shared materials
    const maxAniso = this.renderer.capabilities.getMaxAnisotropy();
    this.textures = createProceduralTextures(maxAniso);
    this.mats = createSharedMaterials(this.textures);
    this.geos = createGeometryCache();

    // Sky dome + glowing cartoon sun
    this.skyDome = createSkyDome();
    this.scene.add(this.skyDome.mesh);

    this.sunRig = createSunGroup();
    this.scene.add(this.sunRig.group);

    // Highway ground, curbs, shoulders & continuous asphalt ribbon
    const groundSpan = 720;
    const roadLen = WORLD.totalLength + 80;
    const roadTileRepeatY = roadLen / WORLD.roadTileMeters;
    const grassTileRepeatY = roadLen / WORLD.grassTileMeters;
    const grassTileRepeatX = groundSpan / WORLD.grassTileMeters;

    this.textures.roadColor.repeat.set(1, roadTileRepeatY);
    this.textures.roadRoughness.repeat.set(1, roadTileRepeatY);
    this.textures.grassColor.repeat.set(grassTileRepeatX, grassTileRepeatY);
    this.textures.shoulderColor.repeat.set(1, roadLen / 8.0);
    this.textures.curbColor.repeat.set(1, roadLen / 10.0);

    this.roadMaterial = new THREE.MeshStandardMaterial({
      map: this.textures.roadColor,
      roughnessMap: this.textures.roadRoughness,
      roughness: 1.0,
      metalness: 0.04,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });

    this.grassMaterial = new THREE.MeshStandardMaterial({
      map: this.textures.grassColor,
      color: SKY_MOODS.day.grassTint,
      roughness: 0.92,
      metalness: 0.0,
    });

    this.shoulderMaterial = new THREE.MeshStandardMaterial({
      map: this.textures.shoulderColor,
      roughness: 0.94,
      metalness: 0.0,
    });

    this.curbMaterial = new THREE.MeshStandardMaterial({
      map: this.textures.curbColor,
      roughness: 0.65,
      metalness: 0.05,
    });

    const highwayCenterZ = -roadLen * 0.5 + 88;

    // Wide endless meadow grass ground plane
    const grassGeo = new THREE.PlaneGeometry(groundSpan, roadLen);
    grassGeo.rotateX(-Math.PI / 2);
    const grassMesh = new THREE.Mesh(grassGeo, this.grassMaterial);
    grassMesh.position.set(0, WORLD.grassY, highwayCenterZ);
    grassMesh.receiveShadow = true;
    this.scene.add(grassMesh);
    this.extraDisposables.push(grassGeo);

    // Asphalt highway ribbon (raised slightly above grass to prevent z-fighting)
    const roadGeo = new THREE.PlaneGeometry(WORLD.roadWidth, roadLen);
    roadGeo.rotateX(-Math.PI / 2);
    const roadMesh = new THREE.Mesh(roadGeo, this.roadMaterial);
    roadMesh.position.set(0, WORLD.roadSurfaceY, highwayCenterZ);
    roadMesh.receiveShadow = true;
    this.scene.add(roadMesh);
    this.extraDisposables.push(roadGeo);

    // Raised red-and-white racing rumble curbs + sandy shoulders flanking both sides
    const curbGeo = new THREE.BoxGeometry(WORLD.curbWidth, 0.14, roadLen);
    // Align curb top texture mapping along Z seamlessly
    const shoulderGeo = new THREE.PlaneGeometry(WORLD.shoulderWidth, roadLen);
    shoulderGeo.rotateX(-Math.PI / 2);
    this.extraDisposables.push(curbGeo, shoulderGeo);

    for (const s of [-1, 1]) {
      const curbX = s * (WORLD.roadWidth * 0.5 + WORLD.curbWidth * 0.5);
      const curbMesh = new THREE.Mesh(curbGeo, this.curbMaterial);
      curbMesh.position.set(curbX, WORLD.roadSurfaceY + 0.01, highwayCenterZ);
      curbMesh.receiveShadow = true;
      this.scene.add(curbMesh);

      const shX =
        s * (WORLD.roadWidth * 0.5 + WORLD.curbWidth + WORLD.shoulderWidth * 0.5);
      const shMesh = new THREE.Mesh(shoulderGeo, this.shoulderMaterial);
      shMesh.position.set(shX, WORLD.shoulderY, highwayCenterZ);
      shMesh.receiveShadow = true;
      this.scene.add(shMesh);
    }

    // Re-orient BoxGeometry top UVs on curbMesh so red/white stripes flow along Z
    const curbUvs = curbGeo.attributes.uv;
    const curbPos = curbGeo.attributes.position;
    for (let i = 0; i < curbUvs.count; i++) {
      const x = curbPos.getX(i);
      const z = curbPos.getZ(i);
      curbUvs.setXY(i, (x + WORLD.curbWidth * 0.5) / WORLD.curbWidth, (z + roadLen * 0.5) / roadLen);
    }
    curbUvs.needsUpdate = true;

    // Background snow-capped stylized alpine mountains
    this.mountainBackdrop = createMountainBackdrop(this.mats);
    this.scene.add(this.mountainBackdrop.group);

    // Build fluffy drifting cartoon clouds across the blue sky
    this.buildClouds();

    // Build repeating roadside highway chunks (trees, bushes, rocks, guardrails, lamps, gantries)
    this.buildRoadsideChunks();

    // Build charming cartoon player vehicle driven by active CarSpec & DriverGear
    this.carRig = createRallyCar(
      this.textures,
      this.mats,
      !this.isSoftwareGl,
      this.activeCarSpec,
      this.activeCustomization,
      this.activeDriverGear,
    );
    this.carRig.root.position.set(this.carX, WORLD.roadSurfaceY, 2.6);
    this.scene.add(this.carRig.root);

    // Standing 3D driver shown beside the car when customizing Suit/Helmet/Gloves/Shoes in Garage
    this.standingDriverRig = createRacingDriver(
      this.activeDriverGear,
      this.mats,
      'standing',
      !this.isSoftwareGl,
    );
    this.standingDriverRig.root.position.set(1.95, WORLD.roadSurfaceY, 2.95);
    this.standingDriverRig.root.rotation.y = -0.35;
    this.standingDriverRig.root.visible = false;
    this.scene.add(this.standingDriverRig.root);

    // Pre-build reusable spark particle pool for cartoon collision & coin pops
    this.sparkGeo = new THREE.OctahedronGeometry(0.24, 0);
    this.sparkMatYellow = new THREE.MeshBasicMaterial({ color: 0xffe066 });
    this.sparkMatCoral = new THREE.MeshBasicMaterial({ color: 0xff6b6b });
    this.sparkMatGold = new THREE.MeshBasicMaterial({ color: 0xffc300 });
    this.extraDisposables.push(
      this.sparkGeo,
      this.sparkMatYellow,
      this.sparkMatCoral,
      this.sparkMatGold,
    );

    // Pre-build pool of colorful cartoon obstacle cars moving toward the player
    this.buildObstaclePool();

    // Pre-build pool of spinning collectible gold coins along the highway
    this.buildCoinPool();

    // Pre-warm shaders on hardware GPUs
    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }

    // Event bindings
    this.onResizeBound = () => this.handleResize();
    this.onKeyDownBound = (e) => this.handleKeyDown(e);
    this.onKeyUpBound = (e) => this.handleKeyUp(e);
    this.onContextLostBound = (e) => {
      e.preventDefault();
      this.callbacks.onContextLost?.(true);
    };
    this.onContextRestoredBound = () => {
      this.callbacks.onContextLost?.(false);
    };

    window.addEventListener('resize', this.onResizeBound);
    window.addEventListener('keydown', this.onKeyDownBound);
    window.addEventListener('keyup', this.onKeyUpBound);
    this.renderer.domElement.addEventListener('webglcontextlost', this.onContextLostBound);
    this.renderer.domElement.addEventListener(
      'webglcontextrestored',
      this.onContextRestoredBound,
    );

    // Kick off loop
    this.lastTimeMs = performance.now();
    this.tick();
  }

  private buildClouds() {
    const rng = makeRng(777);
    const cloudCount = 18;
    const spanX = 480;

    for (let i = 0; i < cloudCount; i++) {
      const cloud = createCartoonCloud(this.mats, this.geos, 900 + i * 19);
      const scale = 1.6 + rng() * 2.2;
      cloud.scale.set(scale, scale * (0.85 + rng() * 0.25), scale);

      const x = (i / cloudCount - 0.5) * spanX + (rng() - 0.5) * 32;
      const y = 48 + rng() * 52;
      const z = -95 - rng() * 210;
      cloud.position.set(x, y, z);
      this.scene.add(cloud);

      this.clouds.push({
        group: cloud,
        speedX: 1.8 + rng() * 2.8,
        baseY: y,
        bobPhase: rng() * Math.PI * 2,
        bobAmp: 0.4 + rng() * 0.65,
        spanX,
      });
    }
  }

  private buildRoadsideChunks() {
    const enableShadow = !this.isSoftwareGl;
    const halfGuardX = WORLD.roadWidth * 0.5 + WORLD.curbWidth + WORLD.shoulderWidth * 0.72;

    for (let i = 0; i < WORLD.chunkCount; i++) {
      const chunk = new THREE.Group();
      const rng = makeRng(1337 + i * 97);
      const baseZ = WORLD.nearZ - i * WORLD.chunkLength;
      chunk.position.z = baseZ;

      // Gleaming guardrails along both shoulders
      for (const s of [-1, 1] as const) {
        const rail = createGuardrailSection(
          this.mats,
          WORLD.chunkLength,
          s,
          enableShadow,
        );
        rail.position.set(s * halfGuardX, 0, 0);
        chunk.add(rail);
      }

      // Alternating curved highway lamp posts every chunk
      if (i % 2 === 0) {
        const sideSign: 1 | -1 = (i / 2) % 2 === 0 ? -1 : 1;
        const lamp = createLampPost(this.mats, sideSign, enableShadow);
        lamp.position.set(sideSign * (halfGuardX + 0.95), 0, -4);
        chunk.add(lamp);
      }

      // Lush green trees lining BOTH sides in 2 rich staggered depth rows!
      const roadEdgePad = WORLD.roadWidth * 0.5 - 7.0; // shift outward cleanly for 4-lane highway
      for (const side of [-1, 1] as const) {
        // Row 1: near highway tree line
        const nearTreeCount = 3;
        for (let t = 0; t < nearTreeCount; t++) {
          const tz = -WORLD.chunkLength * 0.5 + (t + 0.5) * (WORLD.chunkLength / nearTreeCount) + (rng() - 0.5) * 3.2;
          const tx = side * (13.4 + roadEdgePad + rng() * 5.2);
          const isPine = rng() > 0.44;
          const tree = isPine
            ? createPineTree(this.mats, this.geos, 2000 + i * 31 + t * 7 + (side > 0 ? 100 : 0), enableShadow)
            : createRoundTree(this.mats, this.geos, 3000 + i * 31 + t * 7 + (side > 0 ? 100 : 0), enableShadow);
          const sc = 0.88 + rng() * 0.42;
          tree.scale.set(sc, sc * (0.94 + rng() * 0.16), sc);
          tree.position.set(tx, 0, tz);
          chunk.add(tree);
        }

        // Row 2: deeper forest belt
        const farTreeCount = 2;
        for (let t = 0; t < farTreeCount; t++) {
          const tz = -WORLD.chunkLength * 0.5 + (t + 0.5) * (WORLD.chunkLength / farTreeCount) + (rng() - 0.5) * 4.5;
          const tx = side * (21.5 + roadEdgePad + rng() * 11.5);
          const isPine = rng() > 0.35;
          const tree = isPine
            ? createPineTree(this.mats, this.geos, 4000 + i * 29 + t * 11 + (side > 0 ? 100 : 0), false)
            : createRoundTree(this.mats, this.geos, 5000 + i * 29 + t * 11 + (side > 0 ? 100 : 0), false);
          const sc = 1.05 + rng() * 0.55;
          tree.scale.set(sc, sc * (0.95 + rng() * 0.2), sc);
          tree.position.set(tx, 0, tz);
          chunk.add(tree);
        }

        // Wildflower bushes tucked beside the guardrail
        const bushCount = 2;
        for (let b = 0; b < bushCount; b++) {
          const bush = createBushCluster(
            this.mats,
            this.geos,
            6000 + i * 17 + b * 5 + (side > 0 ? 50 : 0),
            false,
          );
          const bz = (b === 0 ? -5.5 : 6.0) + (rng() - 0.5) * 4.0;
          const bx = side * (11.1 + roadEdgePad + rng() * 2.1);
          const bs = 0.85 + rng() * 0.45;
          bush.scale.setScalar(bs);
          bush.position.set(bx, 0, bz);
          chunk.add(bush);
        }

        // Occasional cheerful mossy boulders
        if (rng() > 0.45) {
          const rock = createRockCluster(
            this.mats,
            this.geos,
            7000 + i * 23 + (side > 0 ? 90 : 0),
            enableShadow,
          );
          const rs = 0.8 + rng() * 0.65;
          rock.scale.setScalar(rs);
          rock.position.set(side * (12.2 + roadEdgePad + rng() * 3.8), 0, (rng() - 0.5) * 16);
          chunk.add(rock);
        }

        // Rolling green meadow hills flanking the outer corridor
        if (i % 2 === (side > 0 ? 0 : 1)) {
          const hill = createRollingSideHill(
            this.mats,
            side,
            8000 + i * 41 + (side > 0 ? 150 : 0),
          );
          chunk.add(hill.mesh);
          this.extraDisposables.push(hill);
        }
      }

      // Iconic colorful overhead highway sign gantry spaced nicely down the endless loop
      if (i === 3 || i === 11) {
        const gantry = createOverheadGantry(this.mats, this.textures, enableShadow);
        gantry.position.set(0, 0, 0);
        chunk.add(gantry);
      }

      this.chunks.push(chunk);
      this.scene.add(chunk);
    }
  }

  private buildObstaclePool() {
    const enableShadow = !this.isSoftwareGl;
    const poolSize = 10;
    for (let i = 0; i < poolSize; i++) {
      const color = OBSTACLE_CAR_COLORS[i % OBSTACLE_CAR_COLORS.length];
      const variant: 'sedan' | 'van' = i % 3 === 0 ? 'van' : 'sedan';
      const rig = createObstacleCar(color, this.mats, variant, enableShadow);
      rig.root.visible = false;
      this.scene.add(rig.root);
      this.obstacles.push({
        rig,
        active: false,
        x: -WORLD.laneOffset,
        z: -260,
        ownSpeedMps: 10,
        passedPlayer: false,
        hit: false,
      });
    }
  }

  private buildCoinPool() {
    const enableShadow = !this.isSoftwareGl;
    const poolSize = 16;
    for (let i = 0; i < poolSize; i++) {
      const rig = createGoldCoin(this.mats, enableShadow);
      rig.root.visible = false;
      this.scene.add(rig.root);
      this.coinsPool.push({
        rig,
        active: false,
        x: WORLD.laneOffset,
        z: -120,
        phase: i * 0.7,
      });
    }
  }

  private getMoneyEarned(): number {
    return (
      this.coinsCollected * GAME_CONFIG.coinValue +
      this.score * GAME_CONFIG.dodgeBonus
    );
  }

  private triggerCrashVibration(isFinalCrash: boolean) {
    try {
      if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
        navigator.vibrate(
          isFinalCrash ? [140, 40, 180, 40, 120] : [85, 35, 130],
        );
      }
    } catch {
      // Ignore browsers that block or omit vibration API
    }
  }

  private spawnSparkBurst(x: number, y: number, z: number, mode: 'crash' | 'coin' = 'crash') {
    const count = mode === 'crash' ? 18 : 10;
    for (let i = 0; i < count; i++) {
      const mat =
        mode === 'coin'
          ? i % 2 === 0
            ? this.sparkMatYellow
            : this.sparkMatGold
          : i % 2 === 0
            ? this.sparkMatYellow
            : this.sparkMatCoral;
      const mesh = new THREE.Mesh(this.sparkGeo, mat);
      mesh.position.set(x, y, z);
      this.scene.add(mesh);

      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.35;
      const speed = mode === 'coin' ? 3.2 + Math.random() * 4.5 : 5.5 + Math.random() * 8.5;
      this.sparks.push({
        mesh,
        vel: new THREE.Vector3(
          Math.cos(angle) * speed,
          (mode === 'coin' ? 3.8 : 4.8) + Math.random() * 5.0,
          Math.sin(angle) * speed * 0.8 + (mode === 'coin' ? 1.5 : 4.5),
        ),
        life: 0,
        maxLife: mode === 'coin' ? 0.36 + Math.random() * 0.18 : 0.48 + Math.random() * 0.3,
      });
    }
  }

  private trySpawnCoinLine() {
    const freeCoins = this.coinsPool.filter((c) => !c.active);
    const streakLen = Math.min(freeCoins.length, 3 + Math.floor(Math.random() * 2));
    if (streakLen < 2) return;

    const laneX =
      WORLD.laneCenters[Math.floor(Math.random() * WORLD.laneCenters.length)];
    const startZ = -195 - Math.random() * 25;
    const spacingZ = 8.5;

    // Avoid spawning coins right on top of an obstacle car in the same lane
    for (const obs of this.obstacles) {
      if (!obs.active) continue;
      if (Math.abs(obs.x - laneX) < 2.2 && obs.z < startZ + 38 && obs.z > startZ - 35) {
        return;
      }
    }

    for (let i = 0; i < streakLen; i++) {
      const coin = freeCoins[i];
      coin.active = true;
      coin.x = laneX;
      coin.z = startZ - i * spacingZ;
      coin.phase = i * 0.55;
      coin.rig.root.position.set(coin.x, WORLD.roadSurfaceY, coin.z);
      coin.rig.root.visible = true;
    }
  }

  private trySpawnObstacle() {
    const free = this.obstacles.find((o) => !o.active);
    if (!free) return;

    const spawnZ = -215 - Math.random() * 35;

    // Check which of the 4 lanes are occupied near this Z band
    const blockedLanes = new Set<number>();
    for (const o of this.obstacles) {
      if (!o.active) continue;
      if (Math.abs(o.z - spawnZ) < 36) {
        const idx = WORLD.laneCenters.findIndex((lx) => Math.abs(lx - o.x) < 1.8);
        if (idx >= 0) blockedLanes.add(idx);
      }
    }

    // Always keep at least 2 lanes open so high-speed 4-lane weaving stays fair & fun
    if (blockedLanes.size >= 2) {
      return;
    }

    const openIndices = WORLD.laneCenters
      .map((_, i) => i)
      .filter((i) => !blockedLanes.has(i));
    const chosenIdx = openIndices[Math.floor(Math.random() * openIndices.length)];
    const targetX = WORLD.laneCenters[chosenIdx];

    // Rotate cheerful cartoon colors
    const colorHex =
      OBSTACLE_CAR_COLORS[this.spawnCount % OBSTACLE_CAR_COLORS.length];
    this.spawnCount += 1;
    free.rig.bodyMat.color.setHex(colorHex);

    free.active = true;
    free.x = targetX;
    free.z = spawnZ;
    free.ownSpeedMps = 8 + Math.random() * 8; // oncoming traffic speed
    free.passedPlayer = false;
    free.hit = false;
    free.rig.root.position.set(free.x, WORLD.roadSurfaceY, free.z);
    free.rig.root.rotation.set(0, 0, 0);
    free.rig.root.visible = true;
  }

  private handleResize() {
    if (this.disposed) return;
    const width = Math.max(this.container.clientWidth, 1);
    const height = Math.max(this.container.clientHeight, 1);
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(
      this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2),
    );
  }

  private handleKeyDown(e: KeyboardEvent) {
    if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
      return;
    }
    if (e.code === 'ArrowUp' || e.code === 'ArrowDown' || e.code === 'ArrowLeft' || e.code === 'ArrowRight') {
      e.preventDefault();
    }
    this.heldKeys.add(e.code);
  }

  private handleKeyUp(e: KeyboardEvent) {
    this.heldKeys.delete(e.code);
  }

  private updateSteerFromInputs(dt: number) {
    const left =
      this.heldKeys.has('ArrowLeft') || this.heldKeys.has('KeyA');
    const right =
      this.heldKeys.has('ArrowRight') || this.heldKeys.has('KeyD');
    let input = 0;
    if (left) input -= 1;
    if (right) input += 1;
    if (input === 0) input = this.touchSteer;
    this.steerInput = input;

    // W / S (and Up / Down arrows + Mobile Touch pedals) adjust cruising speed; Shift activates Turbo Boost
    if (this.appMode === 'racing' && this.playing && !this.gameOver) {
      const accel =
        this.heldKeys.has('KeyW') ||
        this.heldKeys.has('ArrowUp') ||
        this.touchPedal === 1;
      const brake =
        this.heldKeys.has('KeyS') ||
        this.heldKeys.has('ArrowDown') ||
        this.touchPedal === -1;
      const boostKey =
        this.heldKeys.has('ShiftLeft') ||
        this.heldKeys.has('ShiftRight') ||
        this.touchBoost;

      this.isAccelerating = accel;
      this.isBraking = brake;
      this.isBoosting = boostKey && !brake && this.targetSpeedKmh >= 40;

      if (accel || brake) {
        const accelMult = this.activeCarSpec.category === 'super' ? 1.45 : 1.0;
        const deltaKmh = (accel ? 110 * accelMult : -145) * dt;
        const next = THREE.MathUtils.clamp(
          this.targetSpeedKmh + deltaKmh,
          GAME_CONFIG.minSpeedKmh,
          this.activeCarSpec.maxSpeedKmh,
        );
        if (Math.abs(next - this.targetSpeedKmh) > 0.01) {
          this.targetSpeedKmh = next;
          this.callbacks.onSpeedChange?.(Math.round(next));
        }
      }
    } else {
      this.isAccelerating = false;
      this.isBraking = false;
      this.isBoosting = false;
    }
  }

  private lerpPaletteValues(
    a: SkyMoodPalette,
    b: SkyMoodPalette,
    t: number,
    smoothRate: number,
  ) {
    // Sky gradient shader uniforms
    _colorA.setHex(a.zenith).lerp(_colorB.setHex(b.zenith), t);
    this.skyDome.uniforms.uZenith.value.lerp(_colorA, smoothRate);

    _colorA.setHex(a.midSky).lerp(_colorB.setHex(b.midSky), t);
    this.skyDome.uniforms.uMidSky.value.lerp(_colorA, smoothRate);

    _colorA.setHex(a.horizon).lerp(_colorB.setHex(b.horizon), t);
    this.skyDome.uniforms.uHorizon.value.lerp(_colorA, smoothRate);
    (this.scene.background as THREE.Color).lerp(_colorA, smoothRate);

    // Fog
    _colorA.setHex(a.fogColor).lerp(_colorB.setHex(b.fogColor), t);
    this.fog.color.lerp(_colorA, smoothRate);
    this.fog.near = THREE.MathUtils.lerp(this.fog.near, THREE.MathUtils.lerp(a.fogNear, b.fogNear, t), smoothRate);
    this.fog.far = THREE.MathUtils.lerp(this.fog.far, THREE.MathUtils.lerp(a.fogFar, b.fogFar, t), smoothRate);

    // Directional Sun light & position
    _colorA.setHex(a.sunColor).lerp(_colorB.setHex(b.sunColor), t);
    this.sunLight.color.lerp(_colorA, smoothRate);
    this.sunLight.intensity = THREE.MathUtils.lerp(
      this.sunLight.intensity,
      THREE.MathUtils.lerp(a.sunIntensity, b.sunIntensity, t),
      smoothRate,
    );
    _targetPos.set(
      THREE.MathUtils.lerp(a.sunPosition[0], b.sunPosition[0], t),
      THREE.MathUtils.lerp(a.sunPosition[1], b.sunPosition[1], t),
      THREE.MathUtils.lerp(a.sunPosition[2], b.sunPosition[2], t),
    );
    this.sunLight.position.lerp(_targetPos, smoothRate);

    // Sun visual orb tracks sun direction cleanly across sky dome
    this.sunRig.group.position.set(
      this.sunLight.position.x * 1.9,
      this.sunLight.position.y * 1.55,
      this.sunLight.position.z * 2.4,
    );
    this.sunRig.group.lookAt(this.camera.position);
    _colorA.setHex(a.sunHaloColor).lerp(_colorB.setHex(b.sunHaloColor), t);
    this.sunRig.haloMat.color.lerp(_colorA, smoothRate);
    this.sunRig.outerHaloMat.color.lerp(_colorA, smoothRate);

    // Hemisphere ambient fill light
    _colorA.setHex(a.hemiSky).lerp(_colorB.setHex(b.hemiSky), t);
    this.hemiLight.color.lerp(_colorA, smoothRate);
    _colorA.setHex(a.hemiGround).lerp(_colorB.setHex(b.hemiGround), t);
    this.hemiLight.groundColor.lerp(_colorA, smoothRate);
    this.hemiLight.intensity = THREE.MathUtils.lerp(
      this.hemiLight.intensity,
      THREE.MathUtils.lerp(a.hemiIntensity, b.hemiIntensity, t),
      smoothRate,
    );

    // Rim light
    _colorA.setHex(a.rimColor).lerp(_colorB.setHex(b.rimColor), t);
    this.rimLight.color.lerp(_colorA, smoothRate);
    this.rimLight.intensity = THREE.MathUtils.lerp(
      this.rimLight.intensity,
      THREE.MathUtils.lerp(a.rimIntensity, b.rimIntensity, t),
      smoothRate,
    );

    // Exposure
    this.renderer.toneMappingExposure = THREE.MathUtils.lerp(
      this.renderer.toneMappingExposure,
      THREE.MathUtils.lerp(a.exposure, b.exposure, t),
      smoothRate,
    );

    // Clouds, ground tint, lamp glow
    _colorA.setHex(a.cloudTop).lerp(_colorB.setHex(b.cloudTop), t);
    this.mats.cloudTop.color.lerp(_colorA, smoothRate);
    _colorA.setHex(a.cloudBottom).lerp(_colorB.setHex(b.cloudBottom), t);
    this.mats.cloudBottom.color.lerp(_colorA, smoothRate);

    _colorA.setHex(a.grassTint).lerp(_colorB.setHex(b.grassTint), t);
    this.grassMaterial.color.lerp(_colorA, smoothRate);

    this.mats.lampBulb.emissiveIntensity = THREE.MathUtils.lerp(
      this.mats.lampBulb.emissiveIntensity,
      THREE.MathUtils.lerp(a.lampGlow, b.lampGlow, t),
      smoothRate,
    );
  }

  private applyMoodAndAtmosphere(dt: number) {
    const smoothRate = Math.min(1, 1 - Math.exp(-3.4 * dt));

    if (this.activeMap.lockPalette) {
      const p = this.activeMap.palette;
      this.activePhaseLabel = p.label;
      this.lerpPaletteValues(p, p, 0, smoothRate);
      return;
    }

    if (this.autoDayCycle) {
      if (this.playing) {
        this.dayCycleTime =
          (this.dayCycleTime + dt) % GAME_CONFIG.dayCycleSeconds;
      }
      const frames = DAY_SUNSET_KEYFRAMES;
      const u = (this.dayCycleTime / GAME_CONFIG.dayCycleSeconds) * frames.length;
      const idxA = Math.floor(u) % frames.length;
      const idxB = (idxA + 1) % frames.length;
      const frac = u - Math.floor(u);
      // Smoothstep easing for dreamy natural sky transitions
      const eased = frac * frac * (3 - 2 * frac);
      this.activePhaseLabel = eased < 0.5 ? frames[idxA].label : frames[idxB].label;
      this.lerpPaletteValues(frames[idxA], frames[idxB], eased, smoothRate);
    } else {
      const mood = SKY_MOODS[this.skyMood];
      this.activePhaseLabel = mood.label;
      this.lerpPaletteValues(mood, mood, 0, smoothRate);
    }
  }

  private updateScene(dt: number) {
    this.elapsedSec += dt;
    this.updateSteerFromInputs(dt);

    // Smooth cruising speed ramp (gentle scenic cruise in menu, slow roll in garage, +24% turbo surge!)
    const isRacing = this.appMode === 'racing';
    const boostCap = Math.round(this.activeCarSpec.maxSpeedKmh * 1.24);
    const goalSpeed =
      this.appMode === 'garage'
        ? 18
        : this.appMode === 'menu'
          ? 74
          : this.playing && !this.gameOver
            ? this.isBoosting
              ? Math.min(boostCap, Math.max(this.targetSpeedKmh + 85, this.activeCarSpec.maxSpeedKmh * 1.12))
              : this.targetSpeedKmh
            : 0;
    this.currentSpeedKmh = THREE.MathUtils.damp(
      this.currentSpeedKmh,
      goalSpeed,
      this.isBoosting ? 5.6 : 4.5,
      dt,
    );
    const speedMps = (this.currentSpeedKmh * 1000) / 3600;
    const dz = speedMps * dt;
    if (isRacing) {
      this.distanceMeters += dz;
    }

    // Timers for collision feedback & realistic damped crash vibration
    if (this.invulnTimer > 0) this.invulnTimer = Math.max(0, this.invulnTimer - dt);
    if (this.hitFlashTimer > 0) this.hitFlashTimer = Math.max(0, this.hitFlashTimer - dt);
    if (this.shakeTimer > 0) this.shakeTimer = Math.max(0, this.shakeTimer - dt);
    this.shakeIntensity = THREE.MathUtils.damp(this.shakeIntensity, 0, 5.2, dt);

    // 1. Scroll procedural road, curbs, shoulders & grass UVs in exact sync with chunk movement!
    this.textures.roadColor.offset.y += dz / WORLD.roadTileMeters;
    this.textures.roadRoughness.offset.y += dz / WORLD.roadTileMeters;
    this.textures.grassColor.offset.y += dz / WORLD.grassTileMeters;
    this.textures.shoulderColor.offset.y += dz / 8.0;
    this.textures.curbColor.offset.y += dz / 10.0;

    // 2. Recycle roadside chunks seamlessly toward +Z (behind camera -> wrap far ahead at -Z)
    for (let i = 0; i < this.chunks.length; i++) {
      const c = this.chunks[i];
      c.position.z += dz;
      if (c.position.z > WORLD.nearZ + WORLD.chunkLength * 0.5) {
        c.position.z -= WORLD.totalLength;
      }
    }

    // 3. Gently drift fluffy cartoon clouds across the blue sky
    for (let i = 0; i < this.clouds.length; i++) {
      const cl = this.clouds[i];
      cl.group.position.x += cl.speedX * dt;
      if (cl.group.position.x > cl.spanX * 0.5) {
        cl.group.position.x -= cl.spanX;
      }
      cl.group.position.y =
        cl.baseY + Math.sin(this.elapsedSec * 0.55 + cl.bobPhase) * cl.bobAmp;
    }

    // 4. Update charming drivable player car
    const blinkVisible =
      this.invulnTimer <= 0 || Math.floor(this.invulnTimer * 14) % 2 === 0;
    this.carRig.root.visible = (this.showCar || this.appMode !== 'racing') && blinkVisible;
    if (this.carRig.root.visible || this.showCar) {
      const handlingMult = (0.72 + this.activeCarSpec.handling * 0.14) * this.steeringSensitivity;
      const lateralMax = (speedMps > 2 ? 9.8 : 4.5) * handlingMult;
      const responseRate = (7.2 + this.activeCarSpec.handling * 0.9) * Math.max(0.65, this.steeringSensitivity);

      if (this.appMode === 'garage') {
        // Center car right on the sunlit highway for showroom inspection
        this.carX = THREE.MathUtils.damp(this.carX, 0, 5.5, dt);
        this.carVelX = 0;
        this.carRoll = THREE.MathUtils.damp(this.carRoll, 0, 7.0, dt);
        this.carYaw = THREE.MathUtils.damp(this.carYaw, 0, 7.0, dt);
        this.carPitch = THREE.MathUtils.damp(this.carPitch, 0, 7.0, dt);
      } else if (this.appMode === 'menu') {
        // Gentle scenic weaving cruise across inner lanes on title screen
        const menuTargetX = Math.sin(this.elapsedSec * 0.42) * 3.8;
        this.carX = THREE.MathUtils.damp(this.carX, menuTargetX, 2.5, dt);
        this.carVelX = 0;
        this.carRoll = THREE.MathUtils.damp(
          this.carRoll,
          Math.cos(this.elapsedSec * 0.45) * -0.025,
          4.0,
          dt,
        );
        this.carYaw = THREE.MathUtils.damp(this.carYaw, 0, 4.0, dt);
        this.carPitch = THREE.MathUtils.damp(this.carPitch, 0, 6.0, dt);
      } else {
        const targetVel = this.gameOver ? 0 : this.steerInput * lateralMax;
        this.carVelX = THREE.MathUtils.damp(this.carVelX, targetVel, responseRate, dt);
        this.carX = THREE.MathUtils.clamp(
          this.carX + this.carVelX * dt,
          -WORLD.maxCarX,
          WORLD.maxCarX,
        );
        if (
          (this.carX <= -WORLD.maxCarX && this.carVelX < 0) ||
          (this.carX >= WORLD.maxCarX && this.carVelX > 0)
        ) {
          this.carVelX = 0;
        }
        const normVel = this.carVelX / Math.max(lateralMax, 1);
        const targetRoll = -normVel * (this.activeCarSpec.category === 'super' ? 0.065 : 0.095);
        this.carRoll = THREE.MathUtils.damp(this.carRoll, targetRoll, 9.0, dt);
        this.carYaw = THREE.MathUtils.damp(this.carYaw, -normVel * 0.16, 9.5, dt);
        // Realistic suspension squat (accelerate/boost) & dive (brake)
        const targetPitch = this.isBoosting
          ? 0.038
          : this.isAccelerating
            ? 0.02
            : this.isBraking
              ? -0.036
              : 0;
        this.carPitch = THREE.MathUtils.damp(this.carPitch, targetPitch, 8.5, dt);
      }

      const engineBounce =
        this.playing && !this.gameOver && speedMps > 1
          ? Math.sin(this.elapsedSec * (this.isBoosting ? 28.0 : 16.0)) * (this.isBoosting ? 0.022 : 0.015)
          : 0;
      const hitJoltY =
        this.shakeIntensity > 0.02
          ? Math.sin(this.elapsedSec * 65.0) * this.shakeIntensity * 0.14
          : 0;
      const hitJoltRoll =
        this.shakeIntensity > 0.02
          ? Math.sin(this.elapsedSec * 52.0) * this.shakeIntensity * 0.12
          : 0;

      this.carRig.root.position.set(this.carX, WORLD.roadSurfaceY, 2.6);
      this.carRig.bodyGroup.position.y = engineBounce + Math.abs(hitJoltY);
      this.carRig.bodyGroup.rotation.z = this.carRoll + hitJoltRoll;
      this.carRig.bodyGroup.rotation.y = this.carYaw;
      this.carRig.bodyGroup.rotation.x = this.carPitch;

      // Animate dynamic color-changing Chameleon wraps!
      const wrapSpec = getWrapById(this.activeCustomization.wrapId);
      if (wrapSpec.dynamic && wrapSpec.hueRange) {
        const [hMin, hMax] = wrapSpec.hueRange;
        const t =
          wrapSpec.id === 'chameleon-prism'
            ? (this.elapsedSec * (wrapSpec.speed ?? 0.16)) % 1
            : 0.5 + 0.5 * Math.sin(this.elapsedSec * (wrapSpec.speed ?? 0.25) * Math.PI * 2);
        const hue = (THREE.MathUtils.lerp(hMin, hMax, t) % 1 + 1) % 1;
        this.carRig.paintMat.color.setHSL(
          hue,
          wrapSpec.sat ?? 0.9,
          wrapSpec.light ?? 0.54,
        );
      }

      // Animate nitro exhaust flames during Turbo Boost OR Garage Nitro color preview!
      if (this.nitroPreviewTimer > 0) {
        this.nitroPreviewTimer = Math.max(0, this.nitroPreviewTimer - dt);
      }
      const showFlames =
        (this.isBoosting && isRacing && !this.gameOver) ||
        (this.appMode === 'garage' && this.nitroPreviewTimer > 0);
      const flamePulse = 0.85 + Math.sin(this.elapsedSec * 65.0) * 0.25;
      for (const fl of this.carRig.boostFlames) {
        fl.visible = showFlames;
        if (fl.visible) {
          fl.scale.set(1, 1, flamePulse);
        }
      }

      // Reactive glowing brake lights
      const desiredTailGlow = this.isBraking && isRacing ? 3.2 : this.isBoosting ? 1.5 : 0.85;
      this.carRig.tailLightMat.emissiveIntensity = THREE.MathUtils.damp(
        this.carRig.tailLightMat.emissiveIntensity,
        desiredTailGlow,
        12.0,
        dt,
      );

      // Wheel spin & front wheel steering pivot
      const st = this.activeCarSpec.style;
      const wheelRadius =
        st === 'buggy'
          ? 0.56
          : st === 'formula'
            ? 0.44
            : st === 'hyper' || st === 'supercar'
              ? 0.42
              : 0.46;
      const wheelAngularStep = dz / wheelRadius;
      for (const w of this.carRig.wheels) {
        w.rotation.x -= wheelAngularStep;
      }
      for (const pivot of this.carRig.frontSteerPivots) {
        pivot.rotation.y = THREE.MathUtils.damp(
          pivot.rotation.y,
          this.appMode === 'racing' ? -this.steerInput * 0.36 : 0,
          10.0,
          dt,
        );
      }
    }

    // 5. Dynamic obstacle car spawning, motion toward player, and AABB collision check (active only in racing mode)
    if (isRacing && this.playing && !this.gameOver) {
      this.spawnTimer -= dt;
      if (this.spawnTimer <= 0) {
        this.trySpawnObstacle();
        const speedScale = THREE.MathUtils.clamp(speedMps / 26, 0.78, 2.15);
        this.spawnTimer = (1.25 + Math.random() * 0.75) / speedScale;
      }
    }

    const playerZ = 2.6;
    for (let i = 0; i < this.obstacles.length; i++) {
      const obs = this.obstacles[i];
      if (!obs.active) continue;

      if (isRacing && this.playing && !this.gameOver) {
        const approachDz = (speedMps + obs.ownSpeedMps) * dt;
        obs.z += approachDz;
        obs.rig.root.position.z = obs.z;

        const spinStep = (obs.ownSpeedMps * dt) / 0.42;
        for (const w of obs.rig.wheels) {
          w.rotation.x += spinStep;
        }

        // Check basic AABB collision against player car when player car is shown
        if (this.showCar && !obs.hit && this.invulnTimer <= 0) {
          const dx = Math.abs(obs.x - this.carX);
          const dzOverlap = Math.abs(obs.z - playerZ);
          const hitW = GAME_CONFIG.playerHalfWidth + GAME_CONFIG.obstacleHalfWidth;
          const hitL = GAME_CONFIG.playerHalfLength + GAME_CONFIG.obstacleHalfLength;

          if (dx < hitW && dzOverlap < hitL) {
            obs.hit = true;
            this.lives = Math.max(0, this.lives - 1);
            this.invulnTimer = GAME_CONFIG.invulnSeconds;
            this.hitFlashTimer = 0.48;
            const isFinal = this.lives <= 0;
            this.shakeIntensity = isFinal ? 1.35 : 0.98;
            this.shakeTimer = isFinal ? 0.65 : 0.48;
            this.triggerCrashVibration(isFinal);
            this.currentSpeedKmh = Math.max(22, this.currentSpeedKmh * 0.42);
            this.spawnSparkBurst(
              (obs.x + this.carX) * 0.5,
              1.1,
              (obs.z + playerZ) * 0.5,
              'crash',
            );
            obs.rig.root.rotation.y = obs.x > this.carX ? 0.34 : -0.34;
            obs.x += obs.x > this.carX ? 1.4 : -1.4;
            obs.rig.root.position.x = obs.x;

            if (isFinal) {
              this.gameOver = true;
            }
          }
        }

        // Award dodge point once obstacle passes cleanly past player
        if (!obs.passedPlayer && !obs.hit && obs.z > playerZ + 5.2) {
          obs.passedPlayer = true;
          if (this.showCar) {
            this.score += 1;
          }
        }

        if (obs.z > 32) {
          obs.active = false;
          obs.rig.root.visible = false;
        }
      }
    }

    // 5b. Collectible spinning gold coins on the road (active only in racing mode)
    if (isRacing && this.playing && !this.gameOver) {
      this.coinSpawnTimer -= dt;
      if (this.coinSpawnTimer <= 0) {
        this.trySpawnCoinLine();
        this.coinSpawnTimer = 2.1 + Math.random() * 1.4;
      }
    }

    for (let i = 0; i < this.coinsPool.length; i++) {
      const coin = this.coinsPool[i];
      if (!coin.active) continue;

      coin.rig.spinner.rotation.y += dt * 3.8;
      coin.rig.spinner.position.y =
        1.15 + Math.sin(this.elapsedSec * 4.2 + coin.phase) * 0.16;

      if (isRacing && this.playing && !this.gameOver) {
        coin.z += dz;
        coin.rig.root.position.z = coin.z;

        if (this.showCar) {
          const dx = Math.abs(coin.x - this.carX);
          const dzOverlap = Math.abs(coin.z - playerZ);
          if (
            dx < GAME_CONFIG.coinHalfWidth &&
            dzOverlap < GAME_CONFIG.coinHalfLength
          ) {
            coin.active = false;
            coin.rig.root.visible = false;
            this.coinsCollected += 1;
            this.spawnSparkBurst(coin.x, 1.25, coin.z, 'coin');
            continue;
          }
        }

        if (coin.z > 28) {
          coin.active = false;
          coin.rig.root.visible = false;
        }
      }
    }

    // 5c. Update real remote multiplayer cars on the 4-lane highway
    const localDistKm = this.distanceMeters / 1000;
    for (const entry of this.remoteRigs.values()) {
      const st = entry.state;
      const targetZ = isRacing
        ? THREE.MathUtils.clamp(2.6 - (st.distanceKm - localDistKm) * 260, -170, 26)
        : -10;
      entry.smoothX = THREE.MathUtils.damp(entry.smoothX, st.x, 8.0, dt);
      entry.smoothZ = THREE.MathUtils.damp(entry.smoothZ, targetZ, 5.5, dt);
      entry.rig.root.visible = isRacing && st.alive && entry.smoothZ > -165 && entry.smoothZ < 24;
      entry.rig.root.position.set(entry.smoothX, WORLD.roadSurfaceY, entry.smoothZ);
      const wheelStep = ((st.speedKmh * 1000) / 3600) * dt / 0.44;
      for (const w of entry.rig.wheels) {
        w.rotation.x -= wheelStep;
      }
      for (const fl of entry.rig.boostFlames) {
        fl.visible = st.isBoosting && entry.rig.root.visible;
      }
      const rWrap = getWrapById(st.custom.wrapId);
      if (rWrap.dynamic && rWrap.hueRange) {
        const [hMin, hMax] = rWrap.hueRange;
        const t =
          rWrap.id === 'chameleon-prism'
            ? (this.elapsedSec * (rWrap.speed ?? 0.16)) % 1
            : 0.5 + 0.5 * Math.sin(this.elapsedSec * (rWrap.speed ?? 0.25) * Math.PI * 2);
        entry.rig.paintMat.color.setHSL(
          (THREE.MathUtils.lerp(hMin, hMax, t) % 1 + 1) % 1,
          rWrap.sat ?? 0.9,
          rWrap.light ?? 0.54,
        );
      }
    }

    // Update spark burst particles
    for (let i = this.sparks.length - 1; i >= 0; i--) {
      const sp = this.sparks[i];
      sp.life += dt;
      if (sp.life >= sp.maxLife) {
        this.scene.remove(sp.mesh);
        this.sparks.splice(i, 1);
        continue;
      }
      sp.vel.y -= 18 * dt;
      sp.mesh.position.addScaledVector(sp.vel, dt);
      sp.mesh.rotation.x += 8 * dt;
      sp.mesh.rotation.y += 6 * dt;
      const s = 1 - sp.life / sp.maxLife;
      sp.mesh.scale.setScalar(Math.max(0.01, s));
    }

    // 6. Sky mood & day-to-sunset lighting transition
    this.applyMoodAndAtmosphere(dt);

    // 7. Camera choreography with silky exponential damping, realistic crash vibration & speed FOV
    const preset = CAMERA_PRESETS[this.cameraPreset];
    const vibOscX = Math.sin(this.elapsedSec * 72.0);
    const vibOscY = Math.cos(this.elapsedSec * 89.0);
    const boostShake =
      this.isBoosting && isRacing && !this.gameOver ? 0.065 : 0;
    const activeShake = Math.max(this.shakeIntensity, boostShake);
    const shakeX =
      activeShake > 0.01
        ? vibOscX * activeShake * 0.78
        : 0;
    const shakeY =
      activeShake > 0.01
        ? vibOscY * activeShake * 0.56
        : 0;
    const shakeRoll =
      this.shakeIntensity > 0.01
        ? Math.sin(this.elapsedSec * 58.0) * this.shakeIntensity * 0.045
        : 0;

    // Alive idle animation for standing Garage driver
    if (this.standingDriverRig) {
      const showStanding = this.appMode === 'garage' && this.garageFocus === 'driver';
      this.standingDriverRig.root.visible = showStanding;
      if (showStanding) {
        this.standingDriverRig.root.position.set(1.95, WORLD.roadSurfaceY, 2.95);
        this.standingDriverRig.root.rotation.y = -0.25 + Math.sin(this.elapsedSec * 0.65) * 0.22;
        this.standingDriverRig.bodyGroup.position.y = Math.sin(this.elapsedSec * 2.4) * 0.018;
        this.standingDriverRig.headPivot.rotation.y = Math.sin(this.elapsedSec * 1.1) * 0.18;
        this.standingDriverRig.headPivot.rotation.x = Math.sin(this.elapsedSec * 1.7) * 0.05;
        this.standingDriverRig.leftArmPivot.rotation.x = -0.14 + Math.sin(this.elapsedSec * 2.0) * 0.08;
        this.standingDriverRig.rightArmPivot.rotation.x = -0.2 + Math.cos(this.elapsedSec * 2.0) * 0.08;
      }
    }

    if (this.appMode === 'garage') {
      if (this.garageFocus === 'driver') {
        // Close full-body showcase framing Helmet, Suit, Gloves, and Shoes clearly ABOVE the bottom shelf!
        _targetPos.set(1.15, 1.48, 7.6);
        _targetLook.set(1.95, 0.48, 2.95);
      } else {
        // Silky 3/4 showroom hero orbit framing the selected car clearly ABOVE the bottom garage shelf!
        const orbitAng = this.elapsedSec * 0.42;
        const dist = 7.4;
        _targetPos.set(
          Math.sin(orbitAng) * dist,
          2.75,
          2.6 + Math.cos(orbitAng) * dist,
        );
        _targetLook.set(0, 0.72, 2.6);
      }
      this.camera.position.x = THREE.MathUtils.damp(this.camera.position.x, _targetPos.x, 4.2, dt);
      this.camera.position.y = THREE.MathUtils.damp(this.camera.position.y, _targetPos.y, 4.2, dt);
      this.camera.position.z = THREE.MathUtils.damp(this.camera.position.z, _targetPos.z, 4.2, dt);
      _currentLook.x = THREE.MathUtils.damp(_currentLook.x, _targetLook.x, 4.8, dt);
      _currentLook.y = THREE.MathUtils.damp(_currentLook.y, _targetLook.y, 4.8, dt);
      _currentLook.z = THREE.MathUtils.damp(_currentLook.z, _targetLook.z, 4.8, dt);
      this.camera.lookAt(_currentLook);
    } else if (this.cameraPreset === 'orbit' && this.appMode === 'racing') {
      if (this.cameraTransitionActive) {
        _targetPos.set(...preset.position);
        this.camera.position.x = THREE.MathUtils.damp(
          this.camera.position.x,
          _targetPos.x,
          4.0,
          dt,
        );
        this.camera.position.y = THREE.MathUtils.damp(
          this.camera.position.y,
          _targetPos.y,
          4.0,
          dt,
        );
        this.camera.position.z = THREE.MathUtils.damp(
          this.camera.position.z,
          _targetPos.z,
          4.0,
          dt,
        );
        this.controls.target.x = THREE.MathUtils.damp(
          this.controls.target.x,
          preset.target[0],
          4.0,
          dt,
        );
        this.controls.target.y = THREE.MathUtils.damp(
          this.controls.target.y,
          preset.target[1],
          4.0,
          dt,
        );
        this.controls.target.z = THREE.MathUtils.damp(
          this.controls.target.z,
          preset.target[2],
          4.0,
          dt,
        );
        if (this.camera.position.distanceTo(_targetPos) < 0.25) {
          this.cameraTransitionActive = false;
        }
      }
      this.controls.update();
    } else {
      const carTrackX =
        this.appMode === 'menu'
          ? this.carX * 0.55 + Math.sin(this.elapsedSec * 0.25) * 1.4
          : this.showCar
            ? this.carX * 0.42
            : 0;
      const swayX =
        this.cameraPreset === 'overview' && this.appMode === 'racing'
          ? Math.sin(this.elapsedSec * 0.22) * 1.4
          : carTrackX;

      _targetPos.set(
        (this.appMode === 'menu' ? 0 : preset.position[0]) + swayX + shakeX,
        (this.appMode === 'menu' ? 4.8 : preset.position[1]) + shakeY,
        this.appMode === 'menu' ? 12.2 : preset.position[2],
      );
      _targetLook.set(
        preset.target[0] + (this.showCar ? this.carX * 0.2 : 0),
        this.appMode === 'menu' ? 1.85 : preset.target[1],
        preset.target[2],
      );

      this.camera.position.x = THREE.MathUtils.damp(
        this.camera.position.x,
        _targetPos.x,
        4.2,
        dt,
      );
      this.camera.position.y = THREE.MathUtils.damp(
        this.camera.position.y,
        _targetPos.y,
        4.2,
        dt,
      );
      this.camera.position.z = THREE.MathUtils.damp(
        this.camera.position.z,
        _targetPos.z,
        4.2,
        dt,
      );
      _currentLook.x = THREE.MathUtils.damp(_currentLook.x, _targetLook.x, 4.8, dt);
      _currentLook.y = THREE.MathUtils.damp(_currentLook.y, _targetLook.y, 4.8, dt);
      _currentLook.z = THREE.MathUtils.damp(_currentLook.z, _targetLook.z, 4.8, dt);
      this.camera.lookAt(_currentLook);
      if (Math.abs(shakeRoll) > 0.0005) {
        this.camera.rotation.z += shakeRoll;
      }
    }

    // Dynamic speed + Nitro Boost FOV punch scaled for supercars & megacars (up to 485+ km/h!)
    const speedRatio = THREE.MathUtils.clamp(
      this.currentSpeedKmh / 485,
      0,
      1.15,
    );
    const boostFov = this.isBoosting && isRacing ? 9.5 : 0;
    const desiredFov =
      preset.fov + (this.cameraPreset === 'orbit' ? 0 : speedRatio * 14.5 + boostFov);
    if (Math.abs(this.camera.fov - desiredFov) > 0.05) {
      this.camera.fov = THREE.MathUtils.damp(this.camera.fov, desiredFov, 4.5, dt);
      this.camera.updateProjectionMatrix();
    }

    // Emit throttled HUD telemetry (~12Hz) to React
    const now = performance.now();
    if (now - this.lastHudEmitMs > 85) {
      this.lastHudEmitMs = now;
      this.callbacks.onHudUpdate?.({
        speedKmh: Math.round(this.currentSpeedKmh),
        distanceKm: this.distanceMeters / 1000,
        score: this.score,
        coins: this.coinsCollected,
        money: this.getMoneyEarned(),
        lives: this.lives,
        gameOver: this.gameOver,
        phaseLabel: this.activePhaseLabel,
        hitFlash: this.hitFlashTimer > 0,
        isBoosting: this.isBoosting && isRacing && !this.gameOver,
        carX: this.carX,
      });
    }
  }

  private afterDraw(cb: () => void) {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    const sync = gl.fenceSync ? gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0) : null;
    if (!sync) {
      this.frameId = window.setTimeout(cb, 80);
      return;
    }
    gl.flush();
    const poll = () => {
      if (this.disposed) {
        gl.deleteSync(sync);
        return;
      }
      const state = gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (state === gl.UNSIGNALED) {
        this.frameId = window.setTimeout(poll, 5);
      } else {
        gl.deleteSync(sync);
        this.frameId = window.setTimeout(cb, 80);
      }
    };
    this.frameId = window.setTimeout(poll, 5);
  }

  private tick = () => {
    if (this.disposed) return;

    const now = performance.now();
    const rawDt = (now - this.lastTimeMs) / 1000;
    this.lastTimeMs = now;
    const dt = Math.min(Math.max(rawDt, 0.001), 0.1);

    this.updateScene(dt);
    this.renderer.render(this.scene, this.camera);

    if (this.isSoftwareGl) {
      this.afterDraw(this.tick);
    } else {
      this.frameId = requestAnimationFrame(this.tick);
    }
  };

  // --- Public Imperative Controls ---

  public setPlaying(playing: boolean) {
    this.playing = playing;
  }

  public setSpeedKmh(speed: number) {
    this.targetSpeedKmh = THREE.MathUtils.clamp(speed, 0, this.activeCarSpec.maxSpeedKmh);
  }

  public setCameraPreset(preset: CameraPresetId) {
    this.cameraPreset = preset;
    this.controls.enabled = preset === 'orbit';
    this.cameraTransitionActive = true;
    if (preset === 'orbit') {
      this.controls.target.set(...CAMERA_PRESETS.orbit.target);
    }
  }

  public setSkyMood(mood: SkyMoodId) {
    this.autoDayCycle = false;
    this.skyMood = mood;
    document.body.style.backgroundColor = SKY_MOODS[mood].pageBg;
  }

  public setAutoDayCycle(enabled: boolean) {
    this.autoDayCycle = enabled;
  }

  public setShowCar(show: boolean) {
    this.showCar = show;
  }

  public setTouchSteer(dir: -1 | 0 | 1) {
    this.touchSteer = dir;
  }

  public setTouchPedal(dir: -1 | 0 | 1) {
    this.touchPedal = dir;
  }

  public setBoostActive(active: boolean) {
    this.touchBoost = active;
  }

  public setSteeringSensitivity(sensitivity: number) {
    this.steeringSensitivity = THREE.MathUtils.clamp(sensitivity, 0.5, 2.0);
  }

  public setMode(mode: AppMode) {
    this.appMode = mode;
    this.controls.enabled = mode === 'racing' && this.cameraPreset === 'orbit';
    if (mode !== 'racing') {
      this.clearTrafficAndCoins();
      this.gameOver = false;
      this.hitFlashTimer = 0;
      this.shakeIntensity = 0;
      this.invulnTimer = 0;
    } else {
      this.restartGame();
    }
  }

  public setCarSpec(spec: CarSpec, custom?: CarCustomization) {
    this.activeCarSpec = spec;
    if (custom) {
      this.activeCustomization = { ...custom };
    }
    this.rebuildPlayerCarMesh();
    this.lives = spec.maxLives;
    this.targetSpeedKmh = Math.min(this.targetSpeedKmh, spec.maxSpeedKmh);
  }

  public setCarCustomization(custom: CarCustomization, previewNitro = false) {
    this.activeCustomization = { ...custom };
    this.rebuildPlayerCarMesh();
    if (previewNitro) {
      this.nitroPreviewTimer = 2.0;
    }
  }

  public setDriverGear(gear: DriverGear) {
    this.activeDriverGear = { ...gear };
    this.rebuildPlayerCarMesh();
    this.rebuildStandingDriverMesh();
  }

  public setGarageFocus(focus: 'car' | 'driver') {
    this.garageFocus = focus;
  }

  public setMap(mapId: MapId) {
    const map = getMapById(mapId);
    this.activeMap = map;
    this.grassMaterial.color.setHex(map.groundTint);
    this.shoulderMaterial.color.setHex(map.shoulderTint);
    this.roadMaterial.color.setHex(map.roadTint);
    this.curbMaterial.color.setHex(map.curbTint);
    this.mats.pineGreens.forEach((m, i) => {
      m.color.setHex(i % 2 === 0 ? map.treePrimary : map.treeSecondary);
    });
    this.mats.roundGreens.forEach((m, i) => {
      m.color.setHex(i % 2 === 0 ? map.roundPrimary : map.roundSecondary);
    });
    this.mats.bushGreen.color.setHex(map.bushColor);
    this.mats.rock.color.setHex(map.rockColor);
    this.mats.moss.color.setHex(map.mossColor);
    this.mats.rollingHillMat.color.setHex(map.hillTint);
    this.mats.mountainMat.color.setHex(map.mountainTint);
    document.body.style.backgroundColor = map.palette.pageBg;
  }

  public syncRemotePlayers(players: RemotePlayer[], selfId: string) {
    const activeIds = new Set<string>();
    for (const p of players) {
      if (p.id === selfId) continue;
      activeIds.add(p.id);
      const g = p.driverGear ?? DEFAULT_DRIVER_GEAR;
      const customKey = `${p.custom.wheelId}|${p.custom.nitroId}|${p.custom.wrapId}|${g.suitId}|${g.helmetId}|${g.glovesId}|${g.shoesId}`;
      const existing = this.remoteRigs.get(p.id);
      if (existing && existing.carId === p.carId && existing.customKey === customKey) {
        existing.state = p;
      } else {
        if (existing) {
          this.scene.remove(existing.rig.root);
          existing.rig.dispose();
        }
        const rig = createRallyCar(
          this.textures,
          this.mats,
          !this.isSoftwareGl,
          getCarById(p.carId),
          p.custom,
          g,
        );
        rig.root.position.set(p.x, WORLD.roadSurfaceY, -16);
        this.scene.add(rig.root);
        this.remoteRigs.set(p.id, {
          rig,
          carId: p.carId,
          customKey,
          state: p,
          smoothX: p.x,
          smoothZ: -16,
        });
      }
    }

    for (const [id, entry] of this.remoteRigs.entries()) {
      if (!activeIds.has(id)) {
        this.scene.remove(entry.rig.root);
        entry.rig.dispose();
        this.remoteRigs.delete(id);
      }
    }
  }

  public clearRemotePlayers() {
    for (const entry of this.remoteRigs.values()) {
      this.scene.remove(entry.rig.root);
      entry.rig.dispose();
    }
    this.remoteRigs.clear();
  }

  private rebuildPlayerCarMesh() {
    this.scene.remove(this.carRig.root);
    this.carRig.dispose();
    this.carRig = createRallyCar(
      this.textures,
      this.mats,
      !this.isSoftwareGl,
      this.activeCarSpec,
      this.activeCustomization,
      this.activeDriverGear,
    );
    this.carRig.root.position.set(this.carX, WORLD.roadSurfaceY, 2.6);
    this.scene.add(this.carRig.root);
  }

  private rebuildStandingDriverMesh() {
    if (this.standingDriverRig) {
      this.scene.remove(this.standingDriverRig.root);
      this.standingDriverRig.dispose();
    }
    this.standingDriverRig = createRacingDriver(
      this.activeDriverGear,
      this.mats,
      'standing',
      !this.isSoftwareGl,
    );
    this.standingDriverRig.root.position.set(1.95, WORLD.roadSurfaceY, 2.95);
    this.standingDriverRig.root.rotation.y = -0.35;
    this.standingDriverRig.root.visible =
      this.appMode === 'garage' && this.garageFocus === 'driver';
    this.scene.add(this.standingDriverRig.root);
  }

  private clearTrafficAndCoins() {
    for (const obs of this.obstacles) {
      obs.active = false;
      obs.rig.root.visible = false;
      obs.hit = false;
      obs.passedPlayer = false;
    }
    for (const coin of this.coinsPool) {
      coin.active = false;
      coin.rig.root.visible = false;
    }
  }

  public restartGame() {
    this.appMode = 'racing';
    this.score = 0;
    this.coinsCollected = 0;
    this.distanceMeters = 0;
    this.lives = this.activeCarSpec.maxLives;
    this.gameOver = false;
    this.invulnTimer = 0.8;
    this.hitFlashTimer = 0;
    this.shakeIntensity = 0;
    this.shakeTimer = 0;
    this.carX = WORLD.laneOffset;
    this.carVelX = 0;
    this.carRoll = 0;
    this.carYaw = 0;
    this.spawnTimer = 1.1;
    this.coinSpawnTimer = 0.55;
    this.playing = true;
    this.targetSpeedKmh = Math.min(
      Math.max(WORLD.defaultSpeedKmh, this.targetSpeedKmh),
      this.activeCarSpec.maxSpeedKmh,
    );
    this.clearTrafficAndCoins();
    this.callbacks.onHudUpdate?.({
      speedKmh: Math.round(this.currentSpeedKmh),
      distanceKm: 0,
      score: 0,
      coins: 0,
      money: 0,
      lives: this.lives,
      gameOver: false,
      phaseLabel: this.activePhaseLabel,
      hitFlash: false,
      isBoosting: false,
      carX: this.carX,
    });
  }

  public resetView() {
    if (this.gameOver) {
      this.restartGame();
      return;
    }
    this.carX = WORLD.laneOffset;
    this.carVelX = 0;
    this.carRoll = 0;
    this.carYaw = 0;
    this.cameraTransitionActive = true;
    if (this.cameraPreset === 'orbit') {
      this.controls.target.set(...CAMERA_PRESETS.orbit.target);
    }
  }

  public dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.frameId);
    window.clearTimeout(this.frameId);

    window.removeEventListener('resize', this.onResizeBound);
    window.removeEventListener('keydown', this.onKeyDownBound);
    window.removeEventListener('keyup', this.onKeyUpBound);
    this.renderer.domElement.removeEventListener(
      'webglcontextlost',
      this.onContextLostBound,
    );
    this.renderer.domElement.removeEventListener(
      'webglcontextrestored',
      this.onContextRestoredBound,
    );

    this.controls.dispose();
    this.skyDome.dispose();
    this.sunRig.dispose();
    this.mountainBackdrop.dispose();
    this.carRig.dispose();
    if (this.standingDriverRig) {
      this.scene.remove(this.standingDriverRig.root);
      this.standingDriverRig.dispose();
      this.standingDriverRig = null;
    }
    this.obstacles.forEach((o) => o.rig.dispose());
    this.coinsPool.forEach((c) => c.rig.dispose());
    this.clearRemotePlayers();
    this.sparks.forEach((sp) => this.scene.remove(sp.mesh));
    this.roadMaterial.dispose();
    this.grassMaterial.dispose();
    this.shoulderMaterial.dispose();
    this.curbMaterial.dispose();
    this.extraDisposables.forEach((d) => d.dispose());
    this.geos.dispose();
    this.mats.dispose();
    this.textures.dispose();
    this.renderer.dispose();
    if (this.renderer.domElement.parentNode === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}
