import * as THREE from 'three';
import { CAR_COLORS, SKY_MOODS, WORLD } from './constants';
import { CAR_CATALOG, type CarSpec } from '../game/cars';
import {
  DEFAULT_CUSTOMIZATION,
  getNitroById,
  getWheelById,
  getWrapById,
  type CarCustomization,
} from '../game/customization';
import {
  DEFAULT_DRIVER_GEAR,
  getGlovesById,
  getHelmetById,
  getShoesById,
  getSuitById,
  type DriverGear,
} from '../game/driver';
import type { ProceduralTextureSet } from './textures';

function makeRng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (1664525 * s + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export interface SharedMaterials {
  bark: THREE.MeshStandardMaterial;
  pineGreens: THREE.MeshStandardMaterial[];
  roundGreens: THREE.MeshStandardMaterial[];
  bushGreen: THREE.MeshStandardMaterial;
  flowerColors: THREE.MeshStandardMaterial[];
  rock: THREE.MeshStandardMaterial;
  moss: THREE.MeshStandardMaterial;
  metalPost: THREE.MeshStandardMaterial;
  guardrailWhite: THREE.MeshStandardMaterial;
  reflectorRed: THREE.MeshStandardMaterial;
  gantryTeal: THREE.MeshStandardMaterial;
  concreteBase: THREE.MeshStandardMaterial;
  lampBulb: THREE.MeshStandardMaterial;
  cloudTop: THREE.MeshStandardMaterial;
  cloudBottom: THREE.MeshStandardMaterial;
  shadowDecal: THREE.MeshBasicMaterial;
  rollingHillMat: THREE.MeshStandardMaterial;
  mountainMat: THREE.MeshStandardMaterial;
  dispose: () => void;
}

export function createSharedMaterials(textures: ProceduralTextureSet): SharedMaterials {
  const bark = new THREE.MeshStandardMaterial({
    color: 0x7c4f2b,
    roughness: 0.94,
    metalness: 0.0,
    flatShading: true,
  });

  const pineGreens = [0x1c9b4d, 0x26b859, 0x15803d, 0x38c96b].map(
    (c) =>
      new THREE.MeshStandardMaterial({
        color: c,
        roughness: 0.82,
        metalness: 0.0,
        flatShading: true,
      }),
  );

  const roundGreens = [0x38c94f, 0x52db55, 0x76e04f, 0x2bb34c].map(
    (c) =>
      new THREE.MeshStandardMaterial({
        color: c,
        roughness: 0.78,
        metalness: 0.0,
        flatShading: true,
      }),
  );

  const bushGreen = new THREE.MeshStandardMaterial({
    color: 0x2eb84a,
    roughness: 0.84,
    metalness: 0.0,
    flatShading: true,
  });

  const flowerColors = [0xff6b81, 0xffd43b, 0xffffff, 0x60a5fa, 0xff9f43].map(
    (c) =>
      new THREE.MeshStandardMaterial({
        color: c,
        roughness: 0.45,
        metalness: 0.0,
      }),
  );

  const rock = new THREE.MeshStandardMaterial({
    color: 0x8b98a8,
    roughness: 0.92,
    metalness: 0.02,
    flatShading: true,
  });

  const moss = new THREE.MeshStandardMaterial({
    color: 0x5fd14d,
    roughness: 0.85,
    metalness: 0.0,
    flatShading: true,
  });

  const metalPost = new THREE.MeshStandardMaterial({
    color: 0x3c4b5f,
    roughness: 0.42,
    metalness: 0.65,
  });

  const guardrailWhite = new THREE.MeshStandardMaterial({
    color: 0xf1f5f9,
    roughness: 0.35,
    metalness: 0.45,
  });

  const reflectorRed = new THREE.MeshStandardMaterial({
    color: 0xff4d3b,
    emissive: 0x991b1b,
    emissiveIntensity: 0.35,
    roughness: 0.28,
    metalness: 0.1,
  });

  const gantryTeal = new THREE.MeshStandardMaterial({
    color: 0x0e7490,
    roughness: 0.4,
    metalness: 0.5,
  });

  const concreteBase = new THREE.MeshStandardMaterial({
    color: 0xcbd5e1,
    roughness: 0.92,
    metalness: 0.0,
  });

  const lampBulb = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: 0xf8fbff,
    emissiveIntensity: 0.65,
    roughness: 0.14,
    metalness: 0.0,
  });

  const cloudTop = new THREE.MeshStandardMaterial({
    color: SKY_MOODS.day.cloudTop,
    roughness: 0.92,
    metalness: 0.0,
  });

  const cloudBottom = new THREE.MeshStandardMaterial({
    color: SKY_MOODS.day.cloudBottom,
    roughness: 0.95,
    metalness: 0.0,
  });

  const shadowDecal = new THREE.MeshBasicMaterial({
    map: textures.contactShadow,
    transparent: true,
    opacity: 0.48,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });

  const rollingHillMat = new THREE.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.88,
    metalness: 0.0,
    flatShading: true,
  });

  const mountainMat = new THREE.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.9,
    metalness: 0.0,
    flatShading: true,
  });

  return {
    bark,
    pineGreens,
    roundGreens,
    bushGreen,
    flowerColors,
    rock,
    moss,
    metalPost,
    guardrailWhite,
    reflectorRed,
    gantryTeal,
    concreteBase,
    lampBulb,
    cloudTop,
    cloudBottom,
    shadowDecal,
    rollingHillMat,
    mountainMat,
    dispose: () => {
      bark.dispose();
      pineGreens.forEach((m) => m.dispose());
      roundGreens.forEach((m) => m.dispose());
      bushGreen.dispose();
      flowerColors.forEach((m) => m.dispose());
      rock.dispose();
      moss.dispose();
      metalPost.dispose();
      guardrailWhite.dispose();
      reflectorRed.dispose();
      gantryTeal.dispose();
      concreteBase.dispose();
      lampBulb.dispose();
      cloudTop.dispose();
      cloudBottom.dispose();
      shadowDecal.dispose();
      rollingHillMat.dispose();
      mountainMat.dispose();
    },
  };
}

export interface SkyDomeRig {
  mesh: THREE.Mesh;
  uniforms: {
    uZenith: { value: THREE.Color };
    uMidSky: { value: THREE.Color };
    uHorizon: { value: THREE.Color };
    uGround: { value: THREE.Color };
  };
  dispose: () => void;
}

export function createSkyDome(): SkyDomeRig {
  const uniforms = {
    uZenith: { value: new THREE.Color(SKY_MOODS.day.zenith) },
    uMidSky: { value: new THREE.Color(SKY_MOODS.day.midSky) },
    uHorizon: { value: new THREE.Color(SKY_MOODS.day.horizon) },
    uGround: { value: new THREE.Color(0x90d98b) },
  };

  const geo = new THREE.SphereGeometry(520, 32, 24);
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    uniforms,
    vertexShader: `
      varying vec3 vWorldPos;
      void main() {
        vec4 worldPos = modelMatrix * vec4(position, 1.0);
        vWorldPos = worldPos.xyz;
        gl_Position = projectionMatrix * viewMatrix * worldPos;
      }
    `,
    fragmentShader: `
      uniform vec3 uZenith;
      uniform vec3 uMidSky;
      uniform vec3 uHorizon;
      uniform vec3 uGround;
      varying vec3 vWorldPos;
      void main() {
        float h = normalize(vWorldPos).y;
        vec3 col;
        if (h >= 0.0) {
          float t1 = smoothstep(0.0, 0.24, h);
          float t2 = smoothstep(0.20, 0.78, h);
          col = mix(uHorizon, uMidSky, t1);
          col = mix(col, uZenith, t2);
        } else {
          float tg = smoothstep(0.0, -0.25, h);
          col = mix(uHorizon, uGround, tg);
        }
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });

  const mesh = new THREE.Mesh(geo, mat);
  mesh.renderOrder = -10;
  return {
    mesh,
    uniforms,
    dispose: () => {
      geo.dispose();
      mat.dispose();
    },
  };
}

export interface SunRig {
  group: THREE.Group;
  coreMat: THREE.MeshBasicMaterial;
  haloMat: THREE.MeshBasicMaterial;
  outerHaloMat: THREE.MeshBasicMaterial;
  dispose: () => void;
}

export function createSunGroup(): SunRig {
  const group = new THREE.Group();

  const coreGeo = new THREE.SphereGeometry(16, 20, 16);
  const coreMat = new THREE.MeshBasicMaterial({
    color: 0xfffbe0,
    fog: false,
  });
  const core = new THREE.Mesh(coreGeo, coreMat);
  group.add(core);

  const haloGeo = new THREE.CircleGeometry(28, 32);
  const haloMat = new THREE.MeshBasicMaterial({
    color: SKY_MOODS.day.sunHaloColor,
    transparent: true,
    opacity: 0.36,
    depthWrite: false,
    fog: false,
  });
  const halo = new THREE.Mesh(haloGeo, haloMat);
  halo.position.z = -1;
  group.add(halo);

  const outerGeo = new THREE.CircleGeometry(46, 32);
  const outerHaloMat = new THREE.MeshBasicMaterial({
    color: SKY_MOODS.day.sunHaloColor,
    transparent: true,
    opacity: 0.14,
    depthWrite: false,
    fog: false,
  });
  const outerHalo = new THREE.Mesh(outerGeo, outerHaloMat);
  outerHalo.position.z = -2;
  group.add(outerHalo);

  group.position.set(115, 118, -350);
  group.lookAt(0, 0, 0);

  return {
    group,
    coreMat,
    haloMat,
    outerHaloMat,
    dispose: () => {
      coreGeo.dispose();
      haloGeo.dispose();
      outerGeo.dispose();
      coreMat.dispose();
      haloMat.dispose();
      outerHaloMat.dispose();
    },
  };
}

// Reusable base geometries for trees, bushes, rocks, clouds
export interface GeometryCache {
  trunk: THREE.CylinderGeometry;
  rootFlare: THREE.CylinderGeometry;
  pineTier: THREE.ConeGeometry;
  puff: THREE.IcosahedronGeometry;
  cloudPuff: THREE.SphereGeometry;
  rockChunk: THREE.DodecahedronGeometry;
  flowerHead: THREE.DodecahedronGeometry;
  shadowPlane: THREE.PlaneGeometry;
  dispose: () => void;
}

export function createGeometryCache(): GeometryCache {
  const trunk = new THREE.CylinderGeometry(0.24, 0.42, 2.2, 7);
  trunk.translate(0, 1.1, 0);

  const rootFlare = new THREE.CylinderGeometry(0.4, 0.68, 0.55, 7);
  rootFlare.translate(0, 0.275, 0);

  // Fluted cartoon pine cone skirt
  const pineTier = new THREE.ConeGeometry(2.1, 2.9, 8, 1);
  const pPos = pineTier.attributes.position;
  for (let i = 0; i < pPos.count; i++) {
    const y = pPos.getY(i);
    if (y < -0.5) {
      const ang = Math.atan2(pPos.getZ(i), pPos.getX(i));
      const wobble = 1.0 + Math.sin(ang * 4) * 0.08;
      pPos.setX(i, pPos.getX(i) * wobble);
      pPos.setZ(i, pPos.getZ(i) * wobble);
    }
  }
  pineTier.computeVertexNormals();
  pineTier.translate(0, 1.45, 0);

  const puff = new THREE.IcosahedronGeometry(1.0, 1);
  const cloudPuff = new THREE.SphereGeometry(1.0, 12, 10);
  const rockChunk = new THREE.DodecahedronGeometry(1.0, 0);
  const flowerHead = new THREE.DodecahedronGeometry(0.18, 0);
  const shadowPlane = new THREE.PlaneGeometry(1, 1);
  shadowPlane.rotateX(-Math.PI / 2);

  return {
    trunk,
    rootFlare,
    pineTier,
    puff,
    cloudPuff,
    rockChunk,
    flowerHead,
    shadowPlane,
    dispose: () => {
      trunk.dispose();
      rootFlare.dispose();
      pineTier.dispose();
      puff.dispose();
      cloudPuff.dispose();
      rockChunk.dispose();
      flowerHead.dispose();
      shadowPlane.dispose();
    },
  };
}

export function createPineTree(
  mats: SharedMaterials,
  geos: GeometryCache,
  seed: number,
  enableShadow: boolean,
): THREE.Group {
  const rng = makeRng(seed);
  const group = new THREE.Group();

  // Contact shadow disc
  const shadow = new THREE.Mesh(geos.shadowPlane, mats.shadowDecal);
  shadow.position.y = 0.025;
  shadow.scale.set(5.4, 1, 5.4);
  group.add(shadow);

  // Root flare + trunk
  const root = new THREE.Mesh(geos.rootFlare, mats.bark);
  root.castShadow = enableShadow;
  root.receiveShadow = true;
  group.add(root);

  const trunk = new THREE.Mesh(geos.trunk, mats.bark);
  trunk.scale.set(1.0, 1.05 + rng() * 0.25, 1.0);
  trunk.castShadow = enableShadow;
  trunk.receiveShadow = true;
  group.add(trunk);

  // 3 stacked lush conifer skirts with subtle cartoon lean & rotation offset
  const baseMat = mats.pineGreens[Math.floor(rng() * mats.pineGreens.length)];
  const midMat = mats.pineGreens[Math.floor(rng() * mats.pineGreens.length)];
  const topMat = mats.pineGreens[Math.floor(rng() * mats.pineGreens.length)];

  const tier1 = new THREE.Mesh(geos.pineTier, baseMat);
  tier1.position.y = 1.65;
  tier1.scale.set(1.18, 1.12, 1.18);
  tier1.rotation.y = rng() * Math.PI * 2;
  tier1.rotation.z = (rng() - 0.5) * 0.07;
  tier1.castShadow = enableShadow;
  tier1.receiveShadow = true;
  group.add(tier1);

  const tier2 = new THREE.Mesh(geos.pineTier, midMat);
  tier2.position.y = 3.25;
  tier2.scale.set(0.9, 1.05, 0.9);
  tier2.rotation.y = rng() * Math.PI * 2;
  tier2.rotation.x = (rng() - 0.5) * 0.07;
  tier2.castShadow = enableShadow;
  tier2.receiveShadow = true;
  group.add(tier2);

  const tier3 = new THREE.Mesh(geos.pineTier, topMat);
  tier3.position.y = 4.65;
  tier3.scale.set(0.62, 0.92, 0.62);
  tier3.rotation.y = rng() * Math.PI * 2;
  tier3.castShadow = enableShadow;
  tier3.receiveShadow = true;
  group.add(tier3);

  // Optional 4th tiny crown tuft
  if (rng() > 0.35) {
    const tier4 = new THREE.Mesh(geos.pineTier, topMat);
    tier4.position.y = 5.85;
    tier4.scale.set(0.36, 0.62, 0.36);
    tier4.rotation.y = rng() * Math.PI * 2;
    tier4.castShadow = enableShadow;
    group.add(tier4);
  }

  return group;
}

export function createRoundTree(
  mats: SharedMaterials,
  geos: GeometryCache,
  seed: number,
  enableShadow: boolean,
): THREE.Group {
  const rng = makeRng(seed);
  const group = new THREE.Group();

  const shadow = new THREE.Mesh(geos.shadowPlane, mats.shadowDecal);
  shadow.position.y = 0.025;
  shadow.scale.set(5.2, 1, 5.2);
  group.add(shadow);

  const root = new THREE.Mesh(geos.rootFlare, mats.bark);
  root.castShadow = enableShadow;
  root.receiveShadow = true;
  group.add(root);

  const trunk = new THREE.Mesh(geos.trunk, mats.bark);
  trunk.scale.set(1.08, 1.35 + rng() * 0.25, 1.08);
  trunk.rotation.z = (rng() - 0.5) * 0.1;
  trunk.castShadow = enableShadow;
  trunk.receiveShadow = true;
  group.add(trunk);

  // Small stylized branch nub
  const branch = new THREE.Mesh(geos.trunk, mats.bark);
  branch.scale.set(0.42, 0.62, 0.42);
  branch.position.set(0.18, 2.05, 0);
  branch.rotation.z = -0.68;
  branch.rotation.y = rng() * Math.PI * 2;
  branch.castShadow = enableShadow;
  group.add(branch);

  // Fluffy 5-puff cartoon deciduous crown
  const primaryMat = mats.roundGreens[Math.floor(rng() * mats.roundGreens.length)];
  const highlightMat = mats.roundGreens[(Math.floor(rng() * mats.roundGreens.length) + 1) % mats.roundGreens.length];

  const mainPuff = new THREE.Mesh(geos.puff, primaryMat);
  mainPuff.position.set(0, 4.15, 0);
  mainPuff.scale.set(1.95, 1.65, 1.85);
  mainPuff.rotation.set(rng(), rng(), rng());
  mainPuff.castShadow = enableShadow;
  mainPuff.receiveShadow = true;
  group.add(mainPuff);

  const offsets: Array<[number, number, number, number, boolean]> = [
    [1.15, 3.65, 0.55, 1.2, false],
    [-1.12, 3.75, -0.45, 1.28, false],
    [0.25, 3.9, -1.12, 1.15, false],
    [-0.3, 5.15, 0.35, 1.18, true],
  ];

  for (const [ox, oy, oz, sc, bright] of offsets) {
    const p = new THREE.Mesh(geos.puff, bright ? highlightMat : primaryMat);
    p.position.set(ox + (rng() - 0.5) * 0.25, oy + (rng() - 0.5) * 0.2, oz + (rng() - 0.5) * 0.25);
    p.scale.set(sc * (0.95 + rng() * 0.16), sc * 0.88, sc * (0.95 + rng() * 0.16));
    p.rotation.set(rng() * 3, rng() * 3, rng() * 3);
    p.castShadow = enableShadow;
    p.receiveShadow = true;
    group.add(p);
  }

  return group;
}

export function createBushCluster(
  mats: SharedMaterials,
  geos: GeometryCache,
  seed: number,
  enableShadow: boolean,
): THREE.Group {
  const rng = makeRng(seed);
  const group = new THREE.Group();

  const moundOffsets = [
    [0, 0.48, 0, 0.95],
    [0.72, 0.36, 0.28, 0.68],
    [-0.68, 0.38, -0.22, 0.72],
    [0.12, 0.32, -0.6, 0.6],
  ];

  for (const [x, y, z, s] of moundOffsets) {
    const m = new THREE.Mesh(geos.puff, rng() > 0.35 ? mats.bushGreen : mats.roundGreens[1]);
    m.position.set(x, y, z);
    m.scale.set(s * 1.12, s * 0.74, s);
    m.rotation.set(rng(), rng(), rng());
    m.castShadow = enableShadow;
    m.receiveShadow = true;
    group.add(m);
  }

  // Cheerful cartoon wildflowers poking out
  const flowerCount = 3 + Math.floor(rng() * 3);
  for (let i = 0; i < flowerCount; i++) {
    const fm = mats.flowerColors[Math.floor(rng() * mats.flowerColors.length)];
    const fl = new THREE.Mesh(geos.flowerHead, fm);
    const a = rng() * Math.PI * 2;
    const rad = 0.28 + rng() * 0.52;
    fl.position.set(Math.cos(a) * rad, 0.66 + rng() * 0.32, Math.sin(a) * rad);
    fl.scale.setScalar(0.85 + rng() * 0.4);
    group.add(fl);
  }

  return group;
}

export function createRockCluster(
  mats: SharedMaterials,
  geos: GeometryCache,
  seed: number,
  enableShadow: boolean,
): THREE.Group {
  const rng = makeRng(seed);
  const group = new THREE.Group();

  const main = new THREE.Mesh(geos.rockChunk, mats.rock);
  main.position.y = 0.52;
  main.scale.set(1.25, 0.85, 1.05);
  main.rotation.set(rng(), rng(), rng());
  main.castShadow = enableShadow;
  main.receiveShadow = true;
  group.add(main);

  const side = new THREE.Mesh(geos.rockChunk, mats.rock);
  side.position.set(0.92, 0.32, 0.35);
  side.scale.set(0.68, 0.55, 0.64);
  side.rotation.set(rng(), rng(), rng());
  side.castShadow = enableShadow;
  side.receiveShadow = true;
  group.add(side);

  // Cute moss cap on top
  const cap = new THREE.Mesh(geos.puff, mats.moss);
  cap.position.set(-0.08, 1.08, 0.05);
  cap.scale.set(0.82, 0.26, 0.68);
  cap.rotation.y = rng() * 3;
  group.add(cap);

  return group;
}

export function createLampPost(
  mats: SharedMaterials,
  sideSign: 1 | -1,
  enableShadow: boolean,
): THREE.Group {
  const group = new THREE.Group();

  const baseGeo = new THREE.CylinderGeometry(0.24, 0.34, 0.45, 8);
  const base = new THREE.Mesh(baseGeo, mats.concreteBase);
  base.position.y = 0.225;
  base.castShadow = enableShadow;
  base.receiveShadow = true;
  group.add(base);

  const poleGeo = new THREE.CylinderGeometry(0.09, 0.13, 6.2, 8);
  const pole = new THREE.Mesh(poleGeo, mats.metalPost);
  pole.position.y = 3.35;
  pole.castShadow = enableShadow;
  group.add(pole);

  // Curved arm extending toward highway center
  const armGeo = new THREE.BoxGeometry(2.0, 0.14, 0.14);
  const arm = new THREE.Mesh(armGeo, mats.metalPost);
  arm.position.set(-sideSign * 0.96, 6.32, 0);
  arm.rotation.z = sideSign * -0.14;
  arm.castShadow = enableShadow;
  group.add(arm);

  // Lamp housing hood
  const hoodGeo = new THREE.CylinderGeometry(0.18, 0.46, 0.26, 8);
  const hood = new THREE.Mesh(hoodGeo, mats.guardrailWhite);
  hood.position.set(-sideSign * 1.88, 6.22, 0);
  group.add(hood);

  // Glowing bulb diffuser
  const bulbGeo = new THREE.SphereGeometry(0.22, 10, 8);
  const bulb = new THREE.Mesh(bulbGeo, mats.lampBulb);
  bulb.scale.set(1.15, 0.62, 1.0);
  bulb.position.set(-sideSign * 1.88, 6.08, 0);
  group.add(bulb);

  return group;
}

export function createGuardrailSection(
  mats: SharedMaterials,
  length: number,
  sideSign: 1 | -1,
  enableShadow: boolean,
): THREE.Group {
  const group = new THREE.Group();

  // Horizontal gleaming white rail beam
  const beamGeo = new THREE.BoxGeometry(0.22, 0.34, length);
  const beam = new THREE.Mesh(beamGeo, mats.guardrailWhite);
  beam.position.set(0, 0.72, 0);
  beam.castShadow = enableShadow;
  beam.receiveShadow = true;
  group.add(beam);

  // Subtle lower accent rail stripe
  const lowerGeo = new THREE.BoxGeometry(0.14, 0.14, length);
  const lower = new THREE.Mesh(lowerGeo, mats.metalPost);
  lower.position.set(sideSign * 0.08, 0.56, 0);
  group.add(lower);

  // Posts + red reflector tabs every 4 meters
  const postCount = Math.max(2, Math.round(length / 4));
  const step = length / postCount;
  const postGeo = new THREE.BoxGeometry(0.18, 0.88, 0.18);
  const refGeo = new THREE.BoxGeometry(0.08, 0.2, 0.36);

  for (let i = 0; i < postCount; i++) {
    const pz = -length * 0.5 + step * (i + 0.5);
    const post = new THREE.Mesh(postGeo, mats.metalPost);
    post.position.set(sideSign * 0.12, 0.44, pz);
    post.castShadow = enableShadow;
    group.add(post);

    // Reflector pointing slightly toward road/camera
    if (i % 2 === 0) {
      const ref = new THREE.Mesh(refGeo, mats.reflectorRed);
      ref.position.set(-sideSign * 0.12, 0.72, pz);
      group.add(ref);
    }
  }

  return group;
}

export function createOverheadGantry(
  mats: SharedMaterials,
  textures: ProceduralTextureSet,
  enableShadow: boolean,
): THREE.Group {
  const group = new THREE.Group();
  const halfSpan = WORLD.roadWidth * 0.5 + WORLD.curbWidth + 2.25; // sits neatly outside gravel shoulder

  const baseGeo = new THREE.BoxGeometry(1.5, 0.9, 1.5);
  const pillarGeo = new THREE.CylinderGeometry(0.32, 0.42, 8.8, 10);
  const capGeo = new THREE.BoxGeometry(1.15, 0.45, 1.15);

  for (const s of [-1, 1]) {
    const bx = s * halfSpan;
    const base = new THREE.Mesh(baseGeo, mats.concreteBase);
    base.position.set(bx, 0.45, 0);
    base.castShadow = enableShadow;
    base.receiveShadow = true;
    group.add(base);

    const pillar = new THREE.Mesh(pillarGeo, mats.gantryTeal);
    pillar.position.set(bx, 4.9, 0);
    pillar.castShadow = enableShadow;
    group.add(pillar);

    const cap = new THREE.Mesh(capGeo, mats.guardrailWhite);
    cap.position.set(bx, 9.1, 0);
    group.add(cap);
  }

  // Horizontal twin truss beams spanning over the highway
  const beamLen = halfSpan * 2 + 0.6;
  const beamGeo = new THREE.BoxGeometry(beamLen, 0.36, 0.36);
  const topBeam = new THREE.Mesh(beamGeo, mats.gantryTeal);
  topBeam.position.set(0, 8.95, 0);
  topBeam.castShadow = enableShadow;
  group.add(topBeam);

  const botBeam = new THREE.Mesh(beamGeo, mats.gantryTeal);
  botBeam.position.set(0, 7.65, 0);
  botBeam.castShadow = enableShadow;
  group.add(botBeam);

  // Diagonal bracing struts
  const strutGeo = new THREE.BoxGeometry(0.16, 1.65, 0.16);
  for (let x = -halfSpan + 1.5; x <= halfSpan - 1.5; x += 2.6) {
    const strut = new THREE.Mesh(strutGeo, mats.guardrailWhite);
    strut.position.set(x, 8.3, 0);
    strut.rotation.z = x % 2 === 0 ? 0.48 : -0.48;
    group.add(strut);
  }

  // Crisp procedural highway green sign panel facing approaching camera (+Z)
  const signW = 9.4;
  const signH = 2.35;
  const signBoardGeo = new THREE.BoxGeometry(signW, signH, 0.28);
  const backMat = new THREE.MeshStandardMaterial({
    color: 0x0b5d34,
    roughness: 0.55,
    metalness: 0.2,
  });
  const frontMat = new THREE.MeshStandardMaterial({
    map: textures.highwaySign,
    roughness: 0.42,
    metalness: 0.05,
  });
  const signMesh = new THREE.Mesh(signBoardGeo, [
    backMat,
    backMat,
    backMat,
    backMat,
    frontMat, // +Z faces camera!
    backMat,
  ]);
  signMesh.position.set(0, 8.35, 0.34);
  signMesh.castShadow = enableShadow;
  group.add(signMesh);

  return group;
}

export function createCartoonCloud(
  mats: SharedMaterials,
  geos: GeometryCache,
  seed: number,
): THREE.Group {
  const rng = makeRng(seed);
  const group = new THREE.Group();

  // Soft cool-blue shaded cloud belly puffs
  const baseCount = 4 + Math.floor(rng() * 3);
  for (let i = 0; i < baseCount; i++) {
    const t = baseCount > 1 ? i / (baseCount - 1) - 0.5 : 0;
    const x = t * 11 + (rng() - 0.5) * 1.6;
    const r = 2.4 + (1 - Math.abs(t) * 1.4) * 1.6 + rng() * 0.6;
    const belly = new THREE.Mesh(geos.cloudPuff, mats.cloudBottom);
    belly.position.set(x, -0.55, (rng() - 0.5) * 1.8);
    belly.scale.set(r * 1.15, r * 0.55, r * 0.85);
    group.add(belly);
  }

  // Warm sunlit white billowy cloud tops
  const topCount = 4 + Math.floor(rng() * 3);
  for (let i = 0; i < topCount; i++) {
    const t = topCount > 1 ? i / (topCount - 1) - 0.5 : 0;
    const x = t * 10 + (rng() - 0.5) * 1.4;
    const r = 2.1 + (1 - Math.abs(t) * 1.45) * 2.1 + rng() * 0.8;
    const top = new THREE.Mesh(geos.cloudPuff, mats.cloudTop);
    top.position.set(x, 0.45 + (1 - Math.abs(t) * 1.5) * 1.35, (rng() - 0.5) * 1.5);
    top.scale.set(r * 1.08, r * 0.78, r * 0.88);
    group.add(top);
  }

  return group;
}

/**
 * Generates a sculpted low-poly cartoon mountain peak with vertex-colored
 * elevation bands: emerald meadow base -> slate/teal rock slope -> crisp snow cap!
 */
export function buildStylizedMountainGeometry(
  radius: number,
  height: number,
  radialSegments: number,
  heightSegments: number,
  seed: number,
  hasSnowCap: boolean,
  palette: { base: number; rock: number; mid: number; snow: number },
): THREE.BufferGeometry {
  const rng = makeRng(seed);
  const geo = new THREE.ConeGeometry(radius, height, radialSegments, heightSegments);
  // Shift so base sits flush at y = 0
  geo.translate(0, height * 0.5, 0);

  const pos = geo.attributes.position;
  const phase1 = rng() * Math.PI * 2;
  const phase2 = rng() * Math.PI * 2;

  for (let i = 0; i < pos.count; i++) {
    const vx = pos.getX(i);
    const vy = pos.getY(i);
    const vz = pos.getZ(i);
    const t = vy / height; // 0 bottom, 1 summit

    if (t > 0.01 && t < 0.99) {
      const ang = Math.atan2(vz, vx);
      // Bold sculpted cartoon ridges
      const ridge =
        1.0 +
        Math.sin(ang * 3 + phase1) * 0.16 * (1 - t * 0.4) +
        Math.cos(ang * 5 + phase2) * 0.09 +
        (rng() - 0.5) * 0.08;
      pos.setX(i, vx * ridge);
      pos.setZ(i, vz * ridge);
      pos.setY(i, vy + (rng() - 0.5) * height * 0.035);
    } else if (t >= 0.99) {
      // Slight peak asymmetry for hand-crafted look
      pos.setX(i, (rng() - 0.5) * radius * 0.08);
      pos.setZ(i, (rng() - 0.5) * radius * 0.08);
    }
  }

  // Convert to non-indexed for crisp faceted low-poly cartoon lighting + clean triangle colors
  const nonIndexed = geo.toNonIndexed();
  geo.dispose();
  nonIndexed.computeVertexNormals();

  const niPos = nonIndexed.attributes.position;
  const colors = new Float32Array(niPos.count * 3);
  const baseCol = new THREE.Color(palette.base);
  const midCol = new THREE.Color(palette.mid);
  const rockCol = new THREE.Color(palette.rock);
  const snowCol = new THREE.Color(palette.snow);
  const tempCol = new THREE.Color();

  for (let i = 0; i < niPos.count; i += 3) {
    const avgY = (niPos.getY(i) + niPos.getY(i + 1) + niPos.getY(i + 2)) / 3;
    const avgX = (niPos.getX(i) + niPos.getX(i + 1) + niPos.getX(i + 2)) / 3;
    const avgZ = (niPos.getZ(i) + niPos.getZ(i + 1) + niPos.getZ(i + 2)) / 3;
    const t = avgY / height;
    const ang = Math.atan2(avgZ, avgX);
    const snowLine = 0.66 + Math.sin(ang * 4 + phase1) * 0.065;

    if (hasSnowCap && t >= snowLine) {
      tempCol.copy(snowCol);
    } else if (t >= 0.42) {
      tempCol.copy(rockCol).lerp(midCol, 0.25);
    } else if (t >= 0.2) {
      tempCol.copy(midCol);
    } else {
      tempCol.copy(baseCol);
    }

    // Subtle facet variation for lively cartoon color play
    const jitter = (Math.sin(i * 1.7 + seed) * 0.5 + 0.5) * 0.055 - 0.025;
    tempCol.offsetHSL(0, 0, jitter);

    for (let k = 0; k < 3; k++) {
      colors[(i + k) * 3] = tempCol.r;
      colors[(i + k) * 3 + 1] = tempCol.g;
      colors[(i + k) * 3 + 2] = tempCol.b;
    }
  }

  nonIndexed.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  return nonIndexed;
}

export function createMountainBackdrop(mats: SharedMaterials): {
  group: THREE.Group;
  dispose: () => void;
} {
  const group = new THREE.Group();
  const geometries: THREE.BufferGeometry[] = [];

  const alpinePalette = {
    base: 0x39b556,
    mid: 0x2c8c7c,
    rock: 0x5c7c9e,
    snow: 0xf8fbff,
  };

  const hillPalette = {
    base: 0x45bf4a,
    mid: 0x33a654,
    rock: 0x2d8a64,
    snow: 0xeef7ff,
  };

  // Majestic snow-capped background alpine ring framing the horizon pass
  const alpineSpecs: Array<[number, number, number, number, number, number]> = [
    // [x, z, radius, height, seed, radialSegs]
    [-165, -245, 76, 98, 11, 9],
    [-98, -268, 66, 116, 17, 8],
    [-46, -295, 58, 86, 23, 8], // frames left side of road vista
    [48, -290, 60, 92, 29, 8],  // frames right side of road vista
    [108, -265, 72, 122, 31, 9],
    [176, -238, 78, 96, 37, 8],
    // Distant central alpine spire peeking gently in far horizon valley
    [-6, -328, 74, 78, 43, 9],
    // Side peaks for 360 Orbit mode
    [-210, -140, 74, 84, 53, 8],
    [-220, -20, 72, 72, 59, 8],
    [210, -140, 74, 88, 61, 8],
    [220, -20, 70, 74, 67, 8],
    [-130, 165, 82, 76, 71, 8],
    [0, 195, 92, 72, 73, 9],
    [130, 165, 82, 78, 79, 8],
  ];

  for (const [x, z, r, h, seed, segs] of alpineSpecs) {
    const geo = buildStylizedMountainGeometry(r, h, segs, 4, seed, true, alpinePalette);
    geometries.push(geo);
    const mesh = new THREE.Mesh(geo, mats.mountainMat);
    mesh.position.set(x, -0.5, z);
    mesh.receiveShadow = false;
    group.add(mesh);
  }

  // Cheerful lush green mid-ground foothills flanking the highway valley
  const hillSpecs: Array<[number, number, number, number, number]> = [
    [-92, -175, 48, 34, 101],
    [-58, -195, 36, 26, 107],
    [60, -190, 38, 28, 109],
    [96, -170, 52, 36, 113],
    [-112, -90, 44, 30, 127],
    [114, -85, 46, 32, 131],
  ];

  for (const [x, z, r, h, seed] of hillSpecs) {
    const geo = buildStylizedMountainGeometry(r, h, 9, 3, seed, false, hillPalette);
    geometries.push(geo);
    const mesh = new THREE.Mesh(geo, mats.rollingHillMat);
    mesh.position.set(x, -0.5, z);
    group.add(mesh);
  }

  return {
    group,
    dispose: () => {
      geometries.forEach((g) => g.dispose());
    },
  };
}

export function createRollingSideHill(
  mats: SharedMaterials,
  sideSign: 1 | -1,
  seed: number,
): { mesh: THREE.Mesh; dispose: () => void } {
  const rng = makeRng(seed);
  const r = 18 + rng() * 14;
  const h = 5.5 + rng() * 7.5;
  const geo = buildStylizedMountainGeometry(r, h, 8, 2, seed, false, {
    base: 0x4cc748,
    mid: 0x3db54f,
    rock: 0x329e4c,
    snow: 0x76e05b,
  });
  const mesh = new THREE.Mesh(geo, mats.rollingHillMat);
  mesh.position.set(sideSign * (39 + rng() * 16), -0.3, (rng() - 0.5) * 6);
  mesh.scale.set(1.35, 1.0, 1.15);
  return {
    mesh,
    dispose: () => geo.dispose(),
  };
}

export interface DriverRig {
  root: THREE.Group;
  bodyGroup: THREE.Group;
  headPivot: THREE.Group;
  leftArmPivot: THREE.Group;
  rightArmPivot: THREE.Group;
  dispose: () => void;
}

/**
 * Stylized cartoon racing driver wearing custom suit/costume, aero helmet + visor,
 * racing gloves, and high-top racing shoes/boots.
 */
export function createRacingDriver(
  gear: DriverGear = DEFAULT_DRIVER_GEAR,
  mats: SharedMaterials,
  mode: 'standing' | 'seated',
  enableShadow: boolean,
): DriverRig {
  const root = new THREE.Group();
  const bodyGroup = new THREE.Group();
  root.add(bodyGroup);
  const headPivot = new THREE.Group();
  const leftArmPivot = new THREE.Group();
  const rightArmPivot = new THREE.Group();

  const disposables: Array<{ dispose: () => void }> = [];
  const suit = getSuitById(gear.suitId);
  const helmet = getHelmetById(gear.helmetId);
  const gloves = getGlovesById(gear.glovesId);
  const shoes = getShoesById(gear.shoesId);

  const suitMat = new THREE.MeshStandardMaterial({
    color: suit.primaryColor,
    roughness: 0.62,
    metalness: 0.06,
  });
  const suitAccentMat = new THREE.MeshStandardMaterial({
    color: suit.secondaryColor,
    roughness: 0.45,
    metalness: 0.12,
  });
  const beltMat = new THREE.MeshStandardMaterial({
    color: suit.beltColor,
    roughness: 0.55,
    metalness: 0.25,
  });
  const buckleMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    roughness: 0.25,
    metalness: 0.85,
  });
  const helmetMat = new THREE.MeshPhysicalMaterial({
    color: helmet.shellColor,
    roughness: 0.14,
    metalness: 0.28,
    clearcoat: 1.0,
    clearcoatRoughness: 0.04,
  });
  const helmetStripeMat = new THREE.MeshStandardMaterial({
    color: helmet.stripeColor,
    roughness: 0.22,
    metalness: 0.2,
  });
  const visorMat = new THREE.MeshPhysicalMaterial({
    color: helmet.visorColor,
    roughness: helmet.mirrorVisor ? 0.05 : 0.1,
    metalness: helmet.mirrorVisor ? 0.92 : 0.35,
    clearcoat: 1.0,
    clearcoatRoughness: 0.02,
  });
  const gloveMat = new THREE.MeshStandardMaterial({
    color: gloves.color,
    roughness: 0.68,
    metalness: 0.08,
  });
  const cuffMat = new THREE.MeshStandardMaterial({
    color: gloves.cuffColor,
    roughness: 0.6,
    metalness: 0.1,
  });
  const shoeMat = new THREE.MeshStandardMaterial({
    color: shoes.color,
    roughness: 0.42,
    metalness: 0.12,
  });
  const soleMat = new THREE.MeshStandardMaterial({
    color: shoes.soleColor,
    roughness: 0.88,
    metalness: 0.0,
  });
  const shoeAccentMat = new THREE.MeshStandardMaterial({
    color: shoes.accentColor,
    roughness: 0.38,
    metalness: 0.2,
  });
  disposables.push(
    suitMat,
    suitAccentMat,
    beltMat,
    buckleMat,
    helmetMat,
    helmetStripeMat,
    visorMat,
    gloveMat,
    cuffMat,
    shoeMat,
    soleMat,
    shoeAccentMat,
  );

  // Shared helper geometries
  const torsoGeo = new THREE.BoxGeometry(0.46, 0.56, 0.28);
  const chestStripeGeo = new THREE.BoxGeometry(0.11, 0.57, 0.295);
  const collarGeo = new THREE.CylinderGeometry(0.12, 0.145, 0.08, 12);
  const shoulderGeo = new THREE.SphereGeometry(0.115, 10, 8);
  const beltGeo = new THREE.BoxGeometry(0.48, 0.08, 0.3);
  const buckleGeo = new THREE.BoxGeometry(0.11, 0.075, 0.04);
  const hipGeo = new THREE.BoxGeometry(0.44, 0.18, 0.27);
  const thighGeo = new THREE.CylinderGeometry(0.105, 0.09, 0.42, 10);
  const shinGeo = new THREE.CylinderGeometry(0.088, 0.078, 0.4, 10);
  const kneePadGeo = new THREE.SphereGeometry(0.088, 10, 8);
  const stripeLegGeo = new THREE.BoxGeometry(0.04, 0.72, 0.07);
  const upperArmGeo = new THREE.CylinderGeometry(0.08, 0.07, 0.34, 10);
  const forearmGeo = new THREE.CylinderGeometry(0.068, 0.06, 0.28, 10);
  const cuffGeo = new THREE.CylinderGeometry(0.074, 0.068, 0.09, 10);
  const gloveHandGeo = new THREE.SphereGeometry(0.076, 10, 8);
  const thumbGeo = new THREE.SphereGeometry(0.036, 8, 6);
  const soleGeo = new THREE.BoxGeometry(0.165, 0.065, 0.31);
  const shoeUpperGeo = new THREE.BoxGeometry(0.15, 0.115, 0.26);
  const toeGeo = new THREE.SphereGeometry(0.078, 10, 8);
  const ankleGeo = new THREE.CylinderGeometry(0.075, 0.08, 0.11, 10);
  const shoeStripeGeo = new THREE.BoxGeometry(0.162, 0.032, 0.18);
  const helmetGeo = new THREE.SphereGeometry(0.225, 18, 14);
  const helmetStripeGeo = new THREE.BoxGeometry(0.075, 0.47, 0.47);
  const visorGeo = new THREE.SphereGeometry(0.218, 14, 10, -Math.PI * 0.38, Math.PI * 0.76, Math.PI * 0.3, Math.PI * 0.28);
  const chinGeo = new THREE.BoxGeometry(0.22, 0.1, 0.12);
  const earCapGeo = new THREE.CylinderGeometry(0.055, 0.055, 0.45, 10);
  earCapGeo.rotateZ(Math.PI / 2);

  disposables.push(
    torsoGeo,
    chestStripeGeo,
    collarGeo,
    shoulderGeo,
    beltGeo,
    buckleGeo,
    hipGeo,
    thighGeo,
    shinGeo,
    kneePadGeo,
    stripeLegGeo,
    upperArmGeo,
    forearmGeo,
    cuffGeo,
    gloveHandGeo,
    thumbGeo,
    soleGeo,
    shoeUpperGeo,
    toeGeo,
    ankleGeo,
    shoeStripeGeo,
    helmetGeo,
    helmetStripeGeo,
    visorGeo,
    chinGeo,
    earCapGeo,
  );

  // Subtle ground shadow when standing in the Garage
  if (mode === 'standing') {
    const shGeo = new THREE.PlaneGeometry(1.15, 1.15);
    shGeo.rotateX(-Math.PI / 2);
    disposables.push(shGeo);
    const sh = new THREE.Mesh(shGeo, mats.shadowDecal);
    sh.position.y = 0.018;
    root.add(sh);
  }

  // Torso (suit costume) — seated sits lower & faces -Z (forward down the highway!)
  const torsoY = mode === 'standing' ? 1.16 : 0.48;
  const torso = new THREE.Mesh(torsoGeo, suitMat);
  torso.position.set(0, torsoY, 0);
  torso.castShadow = enableShadow;
  bodyGroup.add(torso);

  // Vertical chest stripes + badge accent
  const centerStripe = new THREE.Mesh(chestStripeGeo, suitAccentMat);
  centerStripe.position.set(-0.09, torsoY, 0);
  bodyGroup.add(centerStripe);
  const rightStripe = new THREE.Mesh(chestStripeGeo, suitAccentMat);
  rightStripe.scale.set(0.55, 1.0, 1.0);
  rightStripe.position.set(0.04, torsoY, 0);
  bodyGroup.add(rightStripe);

  // Racing collar
  const collar = new THREE.Mesh(collarGeo, suitAccentMat);
  collar.position.set(0, torsoY + 0.3, 0);
  bodyGroup.add(collar);

  // Belt & metallic buckle
  const belt = new THREE.Mesh(beltGeo, beltMat);
  belt.position.set(0, torsoY - 0.25, 0);
  bodyGroup.add(belt);
  const buckle = new THREE.Mesh(buckleGeo, buckleMat);
  buckle.position.set(0, torsoY - 0.25, 0.145);
  bodyGroup.add(buckle);

  // Hips
  const hips = new THREE.Mesh(hipGeo, suitMat);
  hips.position.set(0, torsoY - 0.34, 0);
  hips.castShadow = enableShadow;
  bodyGroup.add(hips);

  // Build arms + gloves
  const buildArm = (side: -1 | 1, pivot: THREE.Group) => {
    pivot.position.set(side * 0.27, torsoY + 0.2, 0);
    bodyGroup.add(pivot);

    const shoulder = new THREE.Mesh(shoulderGeo, suitAccentMat);
    shoulder.castShadow = enableShadow;
    pivot.add(shoulder);

    const upper = new THREE.Mesh(upperArmGeo, suitMat);
    upper.position.set(0, -0.17, 0);
    upper.castShadow = enableShadow;
    pivot.add(upper);

    const foreGroup = new THREE.Group();
    foreGroup.position.set(0, -0.34, 0);
    pivot.add(foreGroup);

    const fore = new THREE.Mesh(forearmGeo, suitMat);
    fore.position.set(0, -0.12, 0);
    fore.castShadow = enableShadow;
    foreGroup.add(fore);

    const cuff = new THREE.Mesh(cuffGeo, cuffMat);
    cuff.position.set(0, -0.24, 0);
    foreGroup.add(cuff);

    const hand = new THREE.Mesh(gloveHandGeo, gloveMat);
    hand.position.set(0, -0.32, 0.01);
    hand.scale.set(0.95, 1.1, 0.88);
    hand.castShadow = enableShadow;
    foreGroup.add(hand);

    const thumb = new THREE.Mesh(thumbGeo, gloveMat);
    thumb.position.set(-side * 0.065, -0.29, 0.045);
    foreGroup.add(thumb);

    if (mode === 'standing') {
      pivot.rotation.z = side * -0.16;
      pivot.rotation.x = -0.1;
      foreGroup.rotation.x = -0.45;
      foreGroup.rotation.z = side * 0.08;
    } else {
      // Reaching forward toward steering wheel! (+Z is driver front in local driver space; we rotate seated driver by PI if needed)
      pivot.rotation.x = -1.02;
      pivot.rotation.z = side * -0.2;
      foreGroup.rotation.x = -0.35;
      foreGroup.rotation.z = side * 0.16;
    }
  };
  buildArm(-1, leftArmPivot);
  buildArm(1, rightArmPivot);

  // Build legs + chunky high-top racing shoes/boots
  const buildShoe = (parent: THREE.Object3D, x: number, y: number, z: number) => {
    const shoeGroup = new THREE.Group();
    shoeGroup.position.set(x, y, z);
    parent.add(shoeGroup);

    const sole = new THREE.Mesh(soleGeo, soleMat);
    sole.position.set(0, 0.032, 0.055);
    sole.castShadow = enableShadow;
    shoeGroup.add(sole);

    const upper = new THREE.Mesh(shoeUpperGeo, shoeMat);
    upper.position.set(0, 0.11, 0.03);
    upper.castShadow = enableShadow;
    shoeGroup.add(upper);

    const toe = new THREE.Mesh(toeGeo, shoeMat);
    toe.position.set(0, 0.095, 0.145);
    toe.scale.set(0.96, 0.72, 1.08);
    shoeGroup.add(toe);

    const ankle = new THREE.Mesh(ankleGeo, suitAccentMat);
    ankle.position.set(0, 0.18, -0.04);
    shoeGroup.add(ankle);

    const stripe = new THREE.Mesh(shoeStripeGeo, shoeAccentMat);
    stripe.position.set(0, 0.11, 0.035);
    shoeGroup.add(stripe);
  };

  for (const side of [-1, 1] as const) {
    if (mode === 'standing') {
      const lx = side * 0.135;
      const thigh = new THREE.Mesh(thighGeo, suitMat);
      thigh.position.set(lx, 0.64, 0);
      thigh.castShadow = enableShadow;
      bodyGroup.add(thigh);

      const knee = new THREE.Mesh(kneePadGeo, suitAccentMat);
      knee.position.set(lx, 0.44, 0.055);
      knee.scale.set(0.95, 0.9, 0.65);
      bodyGroup.add(knee);

      const shin = new THREE.Mesh(shinGeo, suitMat);
      shin.position.set(lx, 0.25, -0.01);
      shin.castShadow = enableShadow;
      bodyGroup.add(shin);

      const legStripe = new THREE.Mesh(stripeLegGeo, suitAccentMat);
      legStripe.position.set(lx + side * 0.088, 0.48, 0);
      bodyGroup.add(legStripe);

      buildShoe(bodyGroup, lx, 0, 0);
    } else {
      const lx = side * 0.135;
      const thigh = new THREE.Mesh(thighGeo, suitMat);
      thigh.rotation.x = Math.PI / 2;
      thigh.position.set(lx, 0.18, 0.22);
      bodyGroup.add(thigh);

      const shin = new THREE.Mesh(shinGeo, suitMat);
      shin.rotation.x = Math.PI * 0.18;
      shin.position.set(lx, 0.06, 0.47);
      bodyGroup.add(shin);

      buildShoe(bodyGroup, lx, -0.14, 0.56);
    }
  }

  // Head / Aero Helmet + Tinted Reflective Visor (faces +Z in local driver space!)
  headPivot.position.set(0, torsoY + 0.5, 0);
  bodyGroup.add(headPivot);

  const shell = new THREE.Mesh(helmetGeo, helmetMat);
  shell.scale.set(0.98, 1.0, 1.08);
  shell.castShadow = enableShadow;
  headPivot.add(shell);

  const hStripe = new THREE.Mesh(helmetStripeGeo, helmetStripeMat);
  hStripe.position.set(0, 0.015, 0);
  hStripe.scale.set(1.0, 1.0, 1.06);
  headPivot.add(hStripe);

  // Curved glossy visor facing forward (+Z)
  const visor = new THREE.Mesh(visorGeo, visorMat);
  visor.rotation.y = Math.PI / 2;
  visor.position.set(0, 0.025, 0.032);
  headPivot.add(visor);

  const chin = new THREE.Mesh(chinGeo, helmetStripeMat);
  chin.position.set(0, -0.115, 0.18);
  headPivot.add(chin);

  const ears = new THREE.Mesh(earCapGeo, beltMat);
  ears.position.set(0, 0, -0.01);
  headPivot.add(ears);

  return {
    root,
    bodyGroup,
    headPivot,
    leftArmPivot,
    rightArmPivot,
    dispose: () => {
      disposables.forEach((d) => d.dispose());
    },
  };
}

export interface RallyCarRig {
  root: THREE.Group;
  bodyGroup: THREE.Group;
  wheels: THREE.Object3D[];
  frontSteerPivots: THREE.Object3D[];
  boostFlames: THREE.Mesh[];
  tailLightMat: THREE.MeshStandardMaterial;
  paintMat: THREE.MeshPhysicalMaterial;
  shadowMesh: THREE.Mesh;
  dispose: () => void;
}

export function createRallyCar(
  textures: ProceduralTextureSet,
  mats: SharedMaterials,
  enableShadow: boolean,
  spec: CarSpec = CAR_CATALOG[0],
  custom: CarCustomization = DEFAULT_CUSTOMIZATION,
  driverGear: DriverGear = DEFAULT_DRIVER_GEAR,
): RallyCarRig {
  const root = new THREE.Group();
  const bodyGroup = new THREE.Group();
  root.add(bodyGroup);

  const disposables: Array<{ dispose: () => void }> = [];
  const boostFlames: THREE.Mesh[] = [];
  const wheelSpec = getWheelById(custom.wheelId);
  const nitroSpec = getNitroById(custom.nitroId);
  const wrapSpec = getWrapById(custom.wrapId);
  const style = spec.style;
  const isVan = style === 'van';
  const isBuggy = style === 'buggy';
  const isSupercar = style === 'supercar';
  const isHyper = style === 'hyper';
  const isFormula = style === 'formula';
  const isExotic = isSupercar || isHyper || isFormula;
  const isMuscle = style === 'muscle';
  const isHatch = style === 'hatch';
  const isGt = style === 'gt';

  const bodyW = isFormula ? 1.52 : isHyper ? 2.22 : isSupercar ? 2.18 : isGt || isMuscle ? 2.04 : 1.94;
  const chassisYOffset = isBuggy ? 0.24 : isFormula ? -0.14 : isHyper ? -0.12 : isSupercar ? -0.08 : 0;
  const wheelRadius = isBuggy ? 0.56 : isFormula ? 0.44 : isHyper || isSupercar ? 0.42 : isVan ? 0.47 : 0.46;

  // Ground contact shadow right under car
  const shadowGeo = new THREE.PlaneGeometry(
    isFormula ? 2.95 : bodyW + 1.32,
    isVan ? 5.6 : isFormula ? 5.9 : isExotic ? 5.85 : 5.4,
  );
  shadowGeo.rotateX(-Math.PI / 2);
  disposables.push(shadowGeo);
  const shadowMesh = new THREE.Mesh(shadowGeo, mats.shadowDecal);
  shadowMesh.position.y = 0.015;
  root.add(shadowMesh);

  // Materials with realistic metallic clearcoat + custom Wrap & Nitro color!
  const paintColor = wrapSpec.color ?? spec.bodyColor;
  const paintMat = new THREE.MeshPhysicalMaterial({
    color: paintColor,
    roughness: wrapSpec.roughness ?? (isExotic ? 0.14 : 0.24),
    metalness: wrapSpec.metalness ?? (isExotic ? 0.52 : 0.22),
    clearcoat: 1.0,
    clearcoatRoughness: wrapSpec.dynamic ? 0.03 : isExotic ? 0.04 : 0.07,
  });
  const stripeMat = new THREE.MeshStandardMaterial({
    color: spec.stripeColor,
    roughness: 0.22,
    metalness: isExotic ? 0.28 : 0.12,
  });
  const trimMat = new THREE.MeshStandardMaterial({
    color: spec.trimColor,
    roughness: isExotic ? 0.42 : 0.72,
    metalness: isExotic ? 0.38 : 0.18,
  });
  const carbonMat = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    roughness: 0.34,
    metalness: 0.48,
  });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: isExotic ? 0x162b49 : CAR_COLORS.glass,
    roughness: 0.06,
    metalness: 0.2,
    clearcoat: 1.0,
    clearcoatRoughness: 0.03,
    transparent: true,
    opacity: 0.44,
    depthWrite: false,
  });
  const rimMat = new THREE.MeshStandardMaterial({
    color: wheelSpec.useCarRim ? spec.rimColor : wheelSpec.rimColor,
    roughness: wheelSpec.emissive ? 0.3 : 0.18,
    metalness: wheelSpec.emissive ? 0.5 : 0.85,
  });
  const rimAccentMat = new THREE.MeshStandardMaterial({
    color: wheelSpec.accentColor,
    emissive: wheelSpec.emissive ? wheelSpec.accentColor : 0x000000,
    emissiveIntensity: wheelSpec.emissive ? 2.2 : 0,
    roughness: wheelSpec.emissive ? 0.12 : 0.32,
    metalness: wheelSpec.emissive ? 0.1 : 0.6,
  });
  const tireMat = new THREE.MeshStandardMaterial({
    color: CAR_COLORS.tire,
    roughness: 0.9,
    metalness: 0.0,
  });
  const tailLightMat = new THREE.MeshStandardMaterial({
    color: 0xff2d20,
    emissive: 0xff1e1e,
    emissiveIntensity: 0.85,
    roughness: 0.16,
  });
  const headLightMat = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    emissive: isExotic ? 0xdbeafe : 0xfff3a1,
    emissiveIntensity: isExotic ? 1.25 : 0.85,
    roughness: 0.12,
  });
  const flameOuterMat = new THREE.MeshBasicMaterial({
    color: nitroSpec.outerColor,
    transparent: true,
    opacity: 0.9,
  });
  const flameCoreMat = new THREE.MeshBasicMaterial({
    color: nitroSpec.coreColor,
    transparent: true,
    opacity: 0.96,
  });
  const plateMat = new THREE.MeshStandardMaterial({
    map: textures.licensePlate,
    roughness: 0.4,
  });
  disposables.push(
    paintMat,
    stripeMat,
    trimMat,
    carbonMat,
    glassMat,
    rimMat,
    rimAccentMat,
    tireMat,
    tailLightMat,
    headLightMat,
    flameOuterMat,
    flameCoreMat,
    plateMat,
  );

  let bumperZ = isVan ? 2.28 : isHatch ? 2.02 : isHyper ? 2.38 : isSupercar ? 2.36 : 2.22;
  let exhaustPositions: Array<[number, number, number]> = [
    [-0.52, 0.44 + chassisYOffset, bumperZ + 0.12],
    [0.52, 0.44 + chassisYOffset, bumperZ + 0.12],
  ];

  // Build lower body silhouette tailored to car style
  if (isFormula) {
    bumperZ = 2.45;
    exhaustPositions = [[0, 0.56, bumperZ + 0.08]];

    // Flat carbon floor plank
    const floorGeo = new THREE.BoxGeometry(1.78, 0.1, 3.85);
    const monocoqueGeo = new THREE.BoxGeometry(0.76, 0.48, 2.75);
    const noseGeo = new THREE.ConeGeometry(0.4, 2.15, 4);
    noseGeo.rotateY(Math.PI / 4);
    noseGeo.rotateX(-Math.PI / 2);
    const sidepodGeo = new THREE.BoxGeometry(0.56, 0.36, 1.85);
    const intakeGeo = new THREE.BoxGeometry(0.52, 0.24, 0.16);
    const engineCoverGeo = new THREE.BoxGeometry(0.46, 0.54, 1.75);
    const finGeo = new THREE.BoxGeometry(0.06, 0.42, 1.15);
    const frontWingGeo = new THREE.BoxGeometry(2.38, 0.08, 0.52);
    const endPlateGeo = new THREE.BoxGeometry(0.06, 0.34, 0.62);
    const haloRingGeo = new THREE.TorusGeometry(0.36, 0.045, 8, 16, Math.PI);
    const helmetGeo = new THREE.SphereGeometry(0.21, 12, 10);
    const wishboneGeo = new THREE.BoxGeometry(1.98, 0.055, 0.08);
    const f1WingGeo = new THREE.BoxGeometry(1.88, 0.1, 0.48);
    const f1StrutGeo = new THREE.BoxGeometry(0.08, 0.66, 0.22);
    const f1EndGeo = new THREE.BoxGeometry(0.07, 0.62, 0.58);
    disposables.push(
      floorGeo,
      monocoqueGeo,
      noseGeo,
      sidepodGeo,
      intakeGeo,
      engineCoverGeo,
      finGeo,
      frontWingGeo,
      endPlateGeo,
      haloRingGeo,
      helmetGeo,
      wishboneGeo,
      f1WingGeo,
      f1StrutGeo,
      f1EndGeo,
    );

    const floor = new THREE.Mesh(floorGeo, carbonMat);
    floor.position.set(0, 0.2, 0.25);
    floor.castShadow = enableShadow;
    bodyGroup.add(floor);

    const mono = new THREE.Mesh(monocoqueGeo, paintMat);
    mono.position.set(0, 0.48, 0.05);
    mono.castShadow = enableShadow;
    bodyGroup.add(mono);

    const nose = new THREE.Mesh(noseGeo, paintMat);
    nose.scale.set(1.0, 0.65, 1.0);
    nose.position.set(0, 0.4, -1.65);
    nose.castShadow = enableShadow;
    bodyGroup.add(nose);

    const noseTip = new THREE.Mesh(
      new THREE.BoxGeometry(0.22, 0.12, 0.9),
      stripeMat,
    );
    noseTip.position.set(0, 0.36, -2.0);
    bodyGroup.add(noseTip);
    disposables.push(noseTip.geometry);

    for (const s of [-1, 1]) {
      const pod = new THREE.Mesh(sidepodGeo, paintMat);
      pod.position.set(s * 0.62, 0.44, 0.32);
      pod.castShadow = enableShadow;
      bodyGroup.add(pod);

      const podAccent = new THREE.Mesh(
        new THREE.BoxGeometry(0.58, 0.1, 1.35),
        stripeMat,
      );
      podAccent.position.set(s * 0.62, 0.6, 0.32);
      bodyGroup.add(podAccent);
      disposables.push(podAccent.geometry);

      const intake = new THREE.Mesh(intakeGeo, carbonMat);
      intake.position.set(s * 0.62, 0.44, -0.58);
      bodyGroup.add(intake);

      const ep = new THREE.Mesh(endPlateGeo, stripeMat);
      ep.position.set(s * 1.19, 0.32, -2.35);
      bodyGroup.add(ep);

      const wStrut = new THREE.Mesh(f1StrutGeo, carbonMat);
      wStrut.position.set(s * 0.34, 0.88, 2.26);
      bodyGroup.add(wStrut);

      const rEnd = new THREE.Mesh(f1EndGeo, stripeMat);
      rEnd.position.set(s * 0.94, 1.04, 2.28);
      rEnd.castShadow = enableShadow;
      bodyGroup.add(rEnd);
    }

    const frontWing = new THREE.Mesh(frontWingGeo, carbonMat);
    frontWing.position.set(0, 0.22, -2.35);
    frontWing.castShadow = enableShadow;
    bodyGroup.add(frontWing);

    // Front & rear suspension wishbones
    for (const wz of [-1.52, 1.48]) {
      for (const wy of [0.34, 0.48]) {
        const wb = new THREE.Mesh(wishboneGeo, carbonMat);
        wb.position.set(0, wy, wz);
        bodyGroup.add(wb);
      }
    }

    const engineCover = new THREE.Mesh(engineCoverGeo, paintMat);
    engineCover.position.set(0, 0.72, 1.08);
    engineCover.castShadow = enableShadow;
    bodyGroup.add(engineCover);

    const sharkFin = new THREE.Mesh(finGeo, stripeMat);
    sharkFin.position.set(0, 1.08, 1.25);
    bodyGroup.add(sharkFin);

    // Seated racing driver (helmet, visor, suit, gloves gripping wheel) + safety Halo
    const f1Driver = createRacingDriver(driverGear, mats, 'seated', false);
    f1Driver.root.position.set(0, 0.34, 0.0);
    f1Driver.root.rotation.y = Math.PI; // face forward (-Z)
    f1Driver.root.scale.setScalar(0.84);
    bodyGroup.add(f1Driver.root);
    disposables.push(f1Driver);

    // Steering wheel visible right in front of gloved hands
    const f1WheelGeo = new THREE.BoxGeometry(0.32, 0.16, 0.04);
    disposables.push(f1WheelGeo);
    const f1Wheel = new THREE.Mesh(f1WheelGeo, carbonMat);
    f1Wheel.position.set(0, 0.64, -0.45);
    f1Wheel.rotation.x = 0.25;
    bodyGroup.add(f1Wheel);

    const halo = new THREE.Mesh(haloRingGeo, carbonMat);
    halo.position.set(0, 0.76, -0.18);
    halo.rotation.x = Math.PI * 0.42;
    bodyGroup.add(halo);

    // Tall F1 dual-element rear wing
    const rearMainWing = new THREE.Mesh(f1WingGeo, carbonMat);
    rearMainWing.position.set(0, 1.24, 2.28);
    rearMainWing.rotation.x = -0.12;
    rearMainWing.castShadow = enableShadow;
    bodyGroup.add(rearMainWing);

    const rearDrs = new THREE.Mesh(f1WingGeo, paintMat);
    rearDrs.scale.set(0.96, 0.85, 0.6);
    rearDrs.position.set(0, 1.38, 2.38);
    rearDrs.rotation.x = -0.18;
    bodyGroup.add(rearDrs);
  } else if (isVan) {
    const hullGeo = new THREE.BoxGeometry(2.14, 0.86, 4.45);
    const roofGeo = new THREE.BoxGeometry(2.08, 0.22, 4.26);
    const sideBandGeo = new THREE.BoxGeometry(2.18, 0.22, 4.42);
    const pillarGeo = new THREE.BoxGeometry(0.14, 0.72, 0.14);
    const sideWinGeo = new THREE.BoxGeometry(0.06, 0.62, 3.85);
    const frontWinGeo = new THREE.BoxGeometry(1.88, 0.62, 0.06);
    const rackBarGeo = new THREE.BoxGeometry(1.62, 0.08, 0.12);
    const boardGeo = new THREE.BoxGeometry(0.58, 0.09, 2.75);
    disposables.push(hullGeo, roofGeo, sideBandGeo, pillarGeo, sideWinGeo, frontWinGeo, rackBarGeo, boardGeo);

    const hull = new THREE.Mesh(hullGeo, paintMat);
    hull.position.set(0, 0.9, 0);
    hull.castShadow = enableShadow;
    hull.receiveShadow = true;
    bodyGroup.add(hull);

    const roof = new THREE.Mesh(roofGeo, stripeMat);
    roof.position.set(0, 2.06, 0);
    roof.castShadow = enableShadow;
    bodyGroup.add(roof);

    const band = new THREE.Mesh(sideBandGeo, stripeMat);
    band.position.set(0, 1.02, 0);
    bodyGroup.add(band);

    for (const sx of [-0.98, 0.98]) {
      for (const sz of [-2.06, 0, 2.06]) {
        const pil = new THREE.Mesh(pillarGeo, paintMat);
        pil.position.set(sx, 1.64, sz);
        pil.castShadow = enableShadow;
        bodyGroup.add(pil);
      }
      const sWin = new THREE.Mesh(sideWinGeo, glassMat);
      sWin.position.set(sx * 1.02, 1.64, 0);
      bodyGroup.add(sWin);
    }

    const fWin = new THREE.Mesh(frontWinGeo, glassMat);
    fWin.position.set(0, 1.64, -2.1);
    bodyGroup.add(fWin);

    const rWin = new THREE.Mesh(frontWinGeo, glassMat);
    rWin.position.set(0, 1.64, 2.1);
    bodyGroup.add(rWin);

    // Cute roof rack + surfboard accent!
    for (const rz of [-0.95, 0.95]) {
      const bar = new THREE.Mesh(rackBarGeo, trimMat);
      bar.position.set(0, 2.22, rz);
      bodyGroup.add(bar);
    }
    const board = new THREE.Mesh(boardGeo, headLightMat);
    board.position.set(0.32, 2.3, 0);
    bodyGroup.add(board);

    // Seated driver clearly visible through open van glass!
    const vanDriver = createRacingDriver(driverGear, mats, 'seated', false);
    vanDriver.root.position.set(-0.42, 0.96, -1.25);
    vanDriver.root.rotation.y = Math.PI;
    vanDriver.root.scale.setScalar(0.84);
    bodyGroup.add(vanDriver.root);
    disposables.push(vanDriver);
  } else {
    // Sleek exotic wedge silhouette for supercar/hyper vs sporty coupe/hatch/muscle
    const bodyHeightTop = isHyper ? 0.84 : isSupercar ? 0.88 : isMuscle ? 1.12 : 1.06;
    const bodyLen = isHatch ? 3.85 : isHyper ? 4.62 : isSupercar ? 4.54 : 4.22;
    const halfL = bodyLen * 0.5;
    const bodyShape = new THREE.Shape();
    bodyShape.moveTo(-halfL + 0.08, 0.24);
    bodyShape.lineTo(halfL - 0.12, 0.24);
    if (isSupercar || isHyper) {
      // Aggressive exotic wedge profile with low nose & sharp tail!
      bodyShape.quadraticCurveTo(halfL + 0.08, 0.26, halfL + 0.08, 0.54);
      bodyShape.lineTo(halfL - 0.04, bodyHeightTop - 0.04);
      bodyShape.lineTo(-halfL + 0.65, bodyHeightTop + 0.02);
      bodyShape.quadraticCurveTo(-halfL - 0.08, bodyHeightTop - 0.2, -halfL - 0.08, 0.42);
      bodyShape.lineTo(-halfL + 0.08, 0.24);
    } else {
      bodyShape.quadraticCurveTo(halfL + 0.1, 0.3, halfL + 0.1, 0.6);
      bodyShape.lineTo(halfL + 0.02, bodyHeightTop - 0.14);
      bodyShape.quadraticCurveTo(halfL - 0.08, bodyHeightTop, halfL - 0.42, bodyHeightTop);
      bodyShape.lineTo(-halfL + 0.3, bodyHeightTop);
      bodyShape.quadraticCurveTo(-halfL - 0.08, bodyHeightTop - 0.08, -halfL - 0.06, 0.64);
      bodyShape.lineTo(-halfL + 0.1, 0.28);
    }

    const bodyGeo = new THREE.ExtrudeGeometry(bodyShape, {
      depth: bodyW,
      bevelEnabled: true,
      bevelSegments: 3,
      bevelSize: isSupercar || isHyper ? 0.07 : 0.09,
      bevelThickness: 0.1,
    });
    bodyGeo.center();
    bodyGeo.rotateY(-Math.PI / 2);
    disposables.push(bodyGeo);

    const chassis = new THREE.Mesh(bodyGeo, paintMat);
    chassis.position.set(0, (isSupercar || isHyper ? 0.72 : 0.8) + chassisYOffset, 0);
    chassis.castShadow = enableShadow;
    chassis.receiveShadow = true;
    bodyGroup.add(chassis);

    // Supercar / Hypercar extra realistic aero details!
    if (isSupercar || isHyper) {
      // Carbon front splitter lip & side skirts
      const splitterGeo = new THREE.BoxGeometry(bodyW + 0.18, 0.09, 0.42);
      const skirtGeo = new THREE.BoxGeometry(0.14, 0.12, bodyLen - 1.2);
      const intakeGeo = new THREE.BoxGeometry(0.24, 0.36, 0.92);
      const louverGeo = new THREE.BoxGeometry(1.16, 0.04, 0.12);
      const rearDiffGeo = new THREE.BoxGeometry(bodyW + 0.06, 0.24, 0.26);
      const finGeo = new THREE.BoxGeometry(0.06, 0.24, 0.28);
      disposables.push(splitterGeo, skirtGeo, intakeGeo, louverGeo, rearDiffGeo, finGeo);

      const splitter = new THREE.Mesh(splitterGeo, carbonMat);
      splitter.position.set(0, 0.3 + chassisYOffset, -halfL - 0.06);
      bodyGroup.add(splitter);

      for (const s of [-1, 1]) {
        const skirt = new THREE.Mesh(skirtGeo, carbonMat);
        skirt.position.set(s * (bodyW * 0.5 + 0.08), 0.32 + chassisYOffset, 0);
        bodyGroup.add(skirt);

        // Flared wide rear hips
        const hipGeo = new THREE.BoxGeometry(0.22, 0.36, 1.5);
        disposables.push(hipGeo);
        const hip = new THREE.Mesh(hipGeo, paintMat);
        hip.position.set(s * (bodyW * 0.5 + 0.06), 0.68 + chassisYOffset, 1.15);
        hip.castShadow = enableShadow;
        bodyGroup.add(hip);

        // Dramatic side air intake scoops
        const scoop = new THREE.Mesh(intakeGeo, carbonMat);
        scoop.position.set(s * (bodyW * 0.5 + 0.06), 0.66 + chassisYOffset, 0.28);
        bodyGroup.add(scoop);

        // Side stripe accents
        const accentGeo = new THREE.BoxGeometry(0.06, 0.09, 2.35);
        disposables.push(accentGeo);
        const accent = new THREE.Mesh(accentGeo, stripeMat);
        accent.position.set(s * (bodyW * 0.5 + 0.11), 0.54 + chassisYOffset, -0.05);
        bodyGroup.add(accent);
      }

      // Rear mid-engine louver slats
      for (let i = 0; i < 4; i++) {
        const slat = new THREE.Mesh(louverGeo, carbonMat);
        slat.position.set(0, 1.07 + chassisYOffset, 1.05 + i * 0.22);
        bodyGroup.add(slat);
      }

      // Aggressive rear diffuser + vertical aero fins
      const diff = new THREE.Mesh(rearDiffGeo, carbonMat);
      diff.position.set(0, 0.36 + chassisYOffset, halfL + 0.04);
      bodyGroup.add(diff);

      for (const fx of [-0.62, -0.22, 0.22, 0.62]) {
        const df = new THREE.Mesh(finGeo, stripeMat);
        df.position.set(fx, 0.34 + chassisYOffset, halfL + 0.14);
        bodyGroup.add(df);
      }

      // Hypercar dorsal shark fin
      if (isHyper) {
        const dorsalGeo = new THREE.BoxGeometry(0.07, 0.36, 1.25);
        disposables.push(dorsalGeo);
        const dorsal = new THREE.Mesh(dorsalGeo, stripeMat);
        dorsal.position.set(0, 1.36 + chassisYOffset, 1.26);
        bodyGroup.add(dorsal);
      }

      // Quad chrome exhausts for supercars/hypercars!
      exhaustPositions = [
        [-0.56, 0.44 + chassisYOffset, bumperZ + 0.08],
        [-0.32, 0.44 + chassisYOffset, bumperZ + 0.08],
        [0.32, 0.44 + chassisYOffset, bumperZ + 0.08],
        [0.56, 0.44 + chassisYOffset, bumperZ + 0.08],
      ];
    }

    // Racing stripe(s) over hood & trunk
    if (isMuscle) {
      const sGeo = new THREE.BoxGeometry(0.24, 0.04, bodyLen + 0.14);
      disposables.push(sGeo);
      for (const ox of [-0.24, 0.24]) {
        const st = new THREE.Mesh(sGeo, stripeMat);
        st.position.set(ox, 1.32 + chassisYOffset, 0);
        bodyGroup.add(st);
      }
      // Bold hood scoop
      const scoopGeo = new THREE.BoxGeometry(0.68, 0.18, 0.72);
      disposables.push(scoopGeo);
      const scoop = new THREE.Mesh(scoopGeo, trimMat);
      scoop.position.set(0, 1.38 + chassisYOffset, -1.05);
      bodyGroup.add(scoop);
    } else if (!isSupercar) {
      const stripeGeo = new THREE.BoxGeometry(isHyper ? 0.46 : 0.56, 0.04, bodyLen + 0.08);
      disposables.push(stripeGeo);
      const stripe = new THREE.Mesh(stripeGeo, stripeMat);
      stripe.position.set(0, (isHyper ? 1.07 : 1.29) + chassisYOffset, 0);
      bodyGroup.add(stripe);
    }

    // Cabin / Greenhouse / Open Roll-Bar Buggy
    if (isBuggy) {
      const postGeo = new THREE.CylinderGeometry(0.06, 0.06, 0.92, 8);
      const roofBarGeo = new THREE.BoxGeometry(1.48, 0.1, 1.45);
      const windGeo = new THREE.BoxGeometry(1.52, 0.48, 0.12);
      disposables.push(postGeo, roofBarGeo, windGeo);
      for (const sx of [-0.68, 0.68]) {
        for (const sz of [-0.55, 0.65]) {
          const p = new THREE.Mesh(postGeo, stripeMat);
          p.position.set(sx, 1.68 + chassisYOffset, sz);
          p.castShadow = enableShadow;
          bodyGroup.add(p);
        }
      }
      const roofCage = new THREE.Mesh(roofBarGeo, trimMat);
      roofCage.position.set(0, 2.12 + chassisYOffset, 0.05);
      bodyGroup.add(roofCage);

      const frontWin = new THREE.Mesh(windGeo, glassMat);
      frontWin.position.set(0, 1.62 + chassisYOffset, -0.68);
      frontWin.rotation.x = 0.4;
      bodyGroup.add(frontWin);

      // Open-air buggy driver showing full helmet, suit, gloves & shoes!
      const buggyDriver = createRacingDriver(driverGear, mats, 'seated', false);
      buggyDriver.root.position.set(-0.34, 1.06 + chassisYOffset, 0.14);
      buggyDriver.root.rotation.y = Math.PI;
      buggyDriver.root.scale.setScalar(0.88);
      bodyGroup.add(buggyDriver.root);
      disposables.push(buggyDriver);

      const steerGeo = new THREE.TorusGeometry(0.16, 0.026, 6, 14);
      disposables.push(steerGeo);
      const steer = new THREE.Mesh(steerGeo, carbonMat);
      steer.position.set(-0.34, 1.38 + chassisYOffset, -0.34);
      steer.rotation.x = 0.35;
      bodyGroup.add(steer);
    } else {
      // Open-interior cockpit with sleek roof panel & slim A/C pillars so the driver is clearly visible!
      const cabinMat = isHatch ? stripeMat : isSupercar || isHyper ? carbonMat : paintMat;
      const roofY = (isSupercar || isHyper ? 1.46 : isHatch ? 1.98 : 1.92) + chassisYOffset;
      const deckY = (isSupercar || isHyper ? 0.98 : isMuscle ? 1.24 : 1.2) + chassisYOffset;
      const cabW = bodyW - (isSupercar || isHyper ? 0.44 : 0.34);
      const cabCenterZ = isSupercar || isHyper ? -0.04 : 0.14;
      const roofLen = isHatch ? 1.78 : isSupercar || isHyper ? 1.15 : 1.28;
      const pillarH = Math.max(0.45, roofY - deckY + 0.08);

      const roofGeo = new THREE.BoxGeometry(cabW, 0.11, roofLen);
      disposables.push(roofGeo);
      const roof = new THREE.Mesh(roofGeo, cabinMat);
      roof.position.set(0, roofY, cabCenterZ);
      roof.castShadow = enableShadow;
      roof.receiveShadow = true;
      bodyGroup.add(roof);

      if (!isHatch && !isSupercar) {
        const roofStripeGeo = new THREE.BoxGeometry(0.46, 0.035, roofLen - 0.06);
        disposables.push(roofStripeGeo);
        const roofStripe = new THREE.Mesh(roofStripeGeo, stripeMat);
        roofStripe.position.set(0, roofY + 0.065, cabCenterZ);
        bodyGroup.add(roofStripe);
      }

      // Slim front A-pillars & rear C-pillars
      const aPillarGeo = new THREE.BoxGeometry(0.085, pillarH + 0.16, 0.085);
      const cPillarGeo = new THREE.BoxGeometry(0.11, pillarH + 0.14, 0.11);
      disposables.push(aPillarGeo, cPillarGeo);
      const frontZ = cabCenterZ - roofLen * 0.5;
      const rearZ = cabCenterZ + roofLen * 0.5;
      for (const s of [-1, 1]) {
        const ap = new THREE.Mesh(aPillarGeo, cabinMat);
        ap.position.set(s * (cabW * 0.5 - 0.03), (roofY + deckY) * 0.5, frontZ - 0.18);
        ap.rotation.x = isSupercar || isHyper ? 0.72 : 0.5;
        ap.castShadow = enableShadow;
        bodyGroup.add(ap);

        const cp = new THREE.Mesh(cPillarGeo, cabinMat);
        cp.position.set(s * (cabW * 0.5 - 0.04), (roofY + deckY) * 0.5, rearZ + (isHatch ? 0.06 : 0.18));
        cp.rotation.x = isHatch ? -0.18 : isSupercar || isHyper ? -0.62 : -0.42;
        cp.castShadow = enableShadow;
        bodyGroup.add(cp);
      }

      // Dark cockpit bucket seat & headrest right behind the driver
      const seatGeo = new THREE.BoxGeometry(0.52, isSupercar || isHyper ? 0.42 : 0.56, 0.12);
      const floorGeo = new THREE.BoxGeometry(cabW - 0.16, 0.08, roofLen + 0.55);
      disposables.push(seatGeo, floorGeo);
      const cFloor = new THREE.Mesh(floorGeo, carbonMat);
      cFloor.position.set(0, deckY - 0.04, cabCenterZ);
      bodyGroup.add(cFloor);
      for (const sx of [-0.36, 0.36]) {
        const seat = new THREE.Mesh(seatGeo, carbonMat);
        seat.position.set(sx, deckY + 0.28, cabCenterZ + 0.24);
        seat.rotation.x = -0.18;
        bodyGroup.add(seat);
      }

      // Seated racing driver inside cockpit (helmet, visor, suit & gloves clearly visible!)
      const carDriver = createRacingDriver(driverGear, mats, 'seated', false);
      carDriver.root.position.set(
        -0.36,
        (isSupercar || isHyper ? 0.78 : isHatch ? 1.06 : 1.04) + chassisYOffset,
        isSupercar || isHyper ? -0.02 : 0.14,
      );
      carDriver.root.rotation.y = Math.PI;
      carDriver.root.scale.setScalar(isSupercar || isHyper ? 0.7 : 0.82);
      bodyGroup.add(carDriver.root);
      disposables.push(carDriver);

      const wheelGeo = new THREE.TorusGeometry(0.14, 0.024, 6, 14);
      disposables.push(wheelGeo);
      const wheelMesh = new THREE.Mesh(wheelGeo, carbonMat);
      wheelMesh.position.set(
        -0.36,
        (isSupercar || isHyper ? 1.06 : isHatch ? 1.36 : 1.32) + chassisYOffset,
        isSupercar || isHyper ? -0.44 : -0.28,
      );
      wheelMesh.rotation.x = 0.35;
      bodyGroup.add(wheelMesh);

      // Subtle glossy semi-transparent windows framing the cockpit
      const winH = isSupercar || isHyper ? 0.38 : 0.56;
      const winY = (roofY + deckY) * 0.5;
      const endWinGeo = new THREE.BoxGeometry(cabW - 0.14, winH, 0.04);
      const sidePaneGeo = new THREE.BoxGeometry(0.04, winH - 0.06, roofLen + 0.18);
      disposables.push(endWinGeo, sidePaneGeo);

      const rearWin = new THREE.Mesh(endWinGeo, glassMat);
      rearWin.position.set(0, winY, rearZ + (isHatch ? 0.08 : 0.2));
      rearWin.rotation.x = isHatch ? -0.18 : isSupercar || isHyper ? -0.62 : -0.42;
      bodyGroup.add(rearWin);

      const frontWin = new THREE.Mesh(endWinGeo, glassMat);
      frontWin.position.set(0, winY, frontZ - 0.2);
      frontWin.rotation.x = isSupercar || isHyper ? 0.72 : 0.5;
      bodyGroup.add(frontWin);

      for (const s of [-1, 1]) {
        const sp = new THREE.Mesh(sidePaneGeo, glassMat);
        sp.position.set(s * (cabW * 0.5 - 0.01), winY, cabCenterZ);
        bodyGroup.add(sp);
      }
    }

    // Side wing mirrors
    const mirrorGeo = new THREE.BoxGeometry(0.28, 0.12, 0.16);
    disposables.push(mirrorGeo);
    for (const s of [-1, 1]) {
      const mirror = new THREE.Mesh(mirrorGeo, paintMat);
      mirror.position.set(s * (bodyW * 0.5 + 0.14), (isSupercar || isHyper ? 1.12 : 1.3) + chassisYOffset, -0.58);
      mirror.castShadow = enableShadow;
      bodyGroup.add(mirror);
    }

    // Spoiler / Rear Wing driven by CarSpec
    if (spec.hasSpoiler) {
      const wingW = spec.spoilerStyle === 'gt' || spec.spoilerStyle === 'double' ? bodyW + 0.4 : bodyW + 0.18;
      const wingH = spec.spoilerStyle === 'gt' ? 1.66 : spec.spoilerStyle === 'double' ? 1.54 : 1.68;
      const strutGeo = new THREE.BoxGeometry(0.1, spec.spoilerStyle === 'gt' ? 0.64 : 0.48, 0.24);
      const wingGeo = new THREE.BoxGeometry(wingW, 0.09, 0.52);
      const endPlateGeo = new THREE.BoxGeometry(0.08, 0.32, 0.62);
      disposables.push(strutGeo, wingGeo, endPlateGeo);
      for (const s of [-1, 1]) {
        const st = new THREE.Mesh(strutGeo, isExotic ? carbonMat : trimMat);
        st.position.set(s * 0.64, wingH - 0.24 + chassisYOffset, halfL - 0.18);
        st.rotation.x = 0.2;
        st.castShadow = enableShadow;
        bodyGroup.add(st);

        const ep = new THREE.Mesh(endPlateGeo, stripeMat);
        ep.position.set(s * (wingW * 0.5), wingH + chassisYOffset, halfL - 0.1);
        ep.castShadow = enableShadow;
        bodyGroup.add(ep);
      }
      const wing = new THREE.Mesh(wingGeo, isExotic ? carbonMat : paintMat);
      wing.position.set(0, wingH + chassisYOffset, halfL - 0.1);
      wing.rotation.x = -0.12;
      wing.castShadow = enableShadow;
      bodyGroup.add(wing);

      if (spec.spoilerStyle === 'double') {
        const upperWing = new THREE.Mesh(wingGeo, stripeMat);
        upperWing.position.set(0, wingH + 0.24 + chassisYOffset, halfL - 0.04);
        upperWing.scale.set(0.95, 0.85, 0.7);
        bodyGroup.add(upperWing);
      }
    }
  }

  // Rear diffuser, exhaust pipes, glowing taillights, nitro flames & license plate
  const exhaustGeo = new THREE.CylinderGeometry(isExotic ? 0.085 : 0.1, isExotic ? 0.095 : 0.11, 0.34, 10);
  exhaustGeo.rotateX(Math.PI / 2);
  const flameOuterGeo = new THREE.ConeGeometry(isExotic ? 0.12 : 0.14, isExotic ? 1.15 : 0.88, 10);
  flameOuterGeo.rotateX(Math.PI / 2);
  flameOuterGeo.translate(0, 0, isExotic ? 0.58 : 0.44);
  const flameCoreGeo = new THREE.ConeGeometry(isExotic ? 0.07 : 0.08, isExotic ? 0.72 : 0.56, 8);
  flameCoreGeo.rotateX(Math.PI / 2);
  flameCoreGeo.translate(0, 0, isExotic ? 0.36 : 0.28);
  disposables.push(exhaustGeo, flameOuterGeo, flameCoreGeo);

  if (!isFormula) {
    const bumperGeo = new THREE.BoxGeometry(bodyW + 0.08, 0.24, 0.22);
    const tailGeo = isSupercar || isHyper ? new THREE.BoxGeometry(bodyW - 0.18, 0.11, 0.08) : new THREE.BoxGeometry(0.48, 0.18, 0.08);
    const headGeo = isSupercar || isHyper ? new THREE.BoxGeometry(0.58, 0.1, 0.08) : new THREE.BoxGeometry(0.48, 0.18, 0.08);
    const plateGeo = new THREE.PlaneGeometry(0.76, 0.28);
    disposables.push(bumperGeo, tailGeo, headGeo, plateGeo);

    const rearBumper = new THREE.Mesh(bumperGeo, isExotic ? carbonMat : trimMat);
    rearBumper.position.set(0, 0.48 + chassisYOffset, bumperZ);
    bodyGroup.add(rearBumper);

    const frontBumper = new THREE.Mesh(bumperGeo, isExotic ? carbonMat : trimMat);
    frontBumper.position.set(0, 0.46 + chassisYOffset, -bumperZ);
    bodyGroup.add(frontBumper);

    if (isSupercar || isHyper) {
      // Iconic full-width LED rear lightbar!
      const bar = new THREE.Mesh(tailGeo, tailLightMat);
      bar.position.set(0, 0.86 + chassisYOffset, bumperZ + 0.07);
      bodyGroup.add(bar);
    } else {
      for (const s of [-1, 1]) {
        const tl = new THREE.Mesh(tailGeo, tailLightMat);
        tl.position.set(s * 0.68, 0.94 + chassisYOffset, bumperZ + 0.07);
        bodyGroup.add(tl);
      }
    }

    for (const s of [-1, 1]) {
      const hl = new THREE.Mesh(headGeo, headLightMat);
      hl.position.set(s * 0.68, (isSupercar || isHyper ? 0.68 : 0.9) + chassisYOffset, -bumperZ - 0.07);
      bodyGroup.add(hl);
    }

    const plate = new THREE.Mesh(plateGeo, plateMat);
    plate.position.set(0, (isSupercar || isHyper ? 0.66 : 0.86) + chassisYOffset, bumperZ + 0.12);
    bodyGroup.add(plate);
  } else {
    // Formula rain light on rear crash structure
    const rainGeo = new THREE.BoxGeometry(0.16, 0.22, 0.08);
    disposables.push(rainGeo);
    const rainLight = new THREE.Mesh(rainGeo, tailLightMat);
    rainLight.position.set(0, 0.34, bumperZ + 0.08);
    bodyGroup.add(rainLight);
  }

  for (const [exX, exY, exZ] of exhaustPositions) {
    const ex = new THREE.Mesh(exhaustGeo, rimMat);
    ex.position.set(exX, exY, exZ);
    bodyGroup.add(ex);

    const fOuter = new THREE.Mesh(flameOuterGeo, flameOuterMat);
    fOuter.position.set(exX, exY, exZ + 0.14);
    fOuter.visible = false;
    bodyGroup.add(fOuter);
    boostFlames.push(fOuter);

    const fCore = new THREE.Mesh(flameCoreGeo, flameCoreMat);
    fCore.position.set(exX, exY, exZ + 0.14);
    fCore.visible = false;
    bodyGroup.add(fCore);
    boostFlames.push(fCore);
  }

  // 4 chunky wheels with customizable 3D rims (Classic Cross, Star 5-Spoke, Deep Mesh, Aero Turbine, Gold Forged, Neon Ring!)
  const wheelWidth = isFormula ? 0.54 : isBuggy ? 0.46 : isExotic ? 0.44 : 0.38;
  const wheelTireGeo = new THREE.CylinderGeometry(wheelRadius, wheelRadius, wheelWidth, 20);
  wheelTireGeo.rotateZ(Math.PI / 2);
  const barrelGeo = new THREE.CylinderGeometry(wheelRadius * 0.68, wheelRadius * 0.68, wheelWidth + 0.025, 16);
  barrelGeo.rotateZ(Math.PI / 2);
  const dishGeo = new THREE.CylinderGeometry(wheelRadius * 0.56, wheelRadius * 0.56, wheelWidth + 0.032, 16);
  dishGeo.rotateZ(Math.PI / 2);
  const hubGeo = new THREE.CylinderGeometry(0.105, 0.105, wheelWidth + 0.068, 10);
  hubGeo.rotateZ(Math.PI / 2);
  const spokeThick = wheelSpec.id === 'mesh' ? 0.042 : wheelSpec.id === 'turbine' ? 0.088 : 0.072;
  const singleSpokeGeo = new THREE.BoxGeometry(wheelWidth + 0.052, wheelRadius * 0.58, spokeThick);
  singleSpokeGeo.translate(0, wheelRadius * 0.28, 0);
  const neonRingGeo = new THREE.TorusGeometry(wheelRadius * 0.72, 0.028, 8, 22);
  neonRingGeo.rotateY(Math.PI / 2);
  disposables.push(wheelTireGeo, barrelGeo, dishGeo, hubGeo, singleSpokeGeo, neonRingGeo);

  const wheels: THREE.Object3D[] = [];
  const frontSteerPivots: THREE.Object3D[] = [];
  const wxOff = isFormula ? 1.06 : bodyW * 0.5 + 0.12;
  const wzOff = isFormula ? 1.5 : isHatch ? 1.2 : isSupercar || isHyper ? 1.44 : 1.34;

  const wheelPositions: Array<[number, number, boolean]> = [
    [-wxOff, -wzOff, true],
    [wxOff, -wzOff, true],
    [-wxOff, wzOff - 0.04, false],
    [wxOff, wzOff - 0.04, false],
  ];

  for (const [wx, wz, isFront] of wheelPositions) {
    const steerPivot = new THREE.Group();
    steerPivot.position.set(wx, wheelRadius, wz);
    bodyGroup.add(steerPivot);

    const wheelSpin = new THREE.Group();
    steerPivot.add(wheelSpin);

    const tire = new THREE.Mesh(wheelTireGeo, tireMat);
    tire.castShadow = enableShadow;
    wheelSpin.add(tire);

    const barrel = new THREE.Mesh(barrelGeo, rimMat);
    wheelSpin.add(barrel);

    // Dark recessed inner dish creates dramatic realistic rim depth!
    const dish = new THREE.Mesh(dishGeo, carbonMat);
    wheelSpin.add(dish);

    // Custom multi-spoke pattern
    const count = wheelSpec.spokeCount;
    for (let k = 0; k < count; k++) {
      const sp = new THREE.Mesh(singleSpokeGeo, rimMat);
      sp.rotation.x = (k / count) * Math.PI * 2;
      if (wheelSpec.angled) {
        sp.rotation.y = 0.22;
      }
      wheelSpin.add(sp);
    }

    // Glowing LED ring or accent outer lip ring on both faces
    if (wheelSpec.emissive || wheelSpec.id === 'turbine' || wheelSpec.id === 'gold') {
      const faceSign = wx < 0 ? -1 : 1;
      const ring = new THREE.Mesh(neonRingGeo, wheelSpec.emissive ? rimAccentMat : rimAccentMat);
      ring.position.x = faceSign * (wheelWidth * 0.5 + 0.015);
      wheelSpin.add(ring);
    }

    const hub = new THREE.Mesh(hubGeo, wheelSpec.emissive ? rimAccentMat : wheelSpec.useCarRim ? stripeMat : rimAccentMat);
    wheelSpin.add(hub);

    wheels.push(wheelSpin);
    if (isFront) frontSteerPivots.push(steerPivot);
  }

  return {
    root,
    bodyGroup,
    wheels,
    frontSteerPivots,
    boostFlames,
    tailLightMat,
    paintMat,
    shadowMesh,
    dispose: () => {
      disposables.forEach((d) => d.dispose());
    },
  };
}

export interface ObstacleCarRig {
  root: THREE.Group;
  bodyMat: THREE.MeshPhysicalMaterial;
  wheels: THREE.Object3D[];
  dispose: () => void;
}

/**
 * Simple, bright, chunky cartoon obstacle car facing +Z (oncoming toward player!)
 * Composite multi-part build: beveled body, contrasting roof/cabin, glossy glass,
 * glowing headlights facing camera (+Z), taillights, bumpers, wheels & contact shadow.
 */
export function createObstacleCar(
  colorHex: number,
  mats: SharedMaterials,
  variant: 'sedan' | 'van',
  enableShadow: boolean,
): ObstacleCarRig {
  const root = new THREE.Group();
  const disposables: Array<{ dispose: () => void }> = [];

  // Ground contact shadow
  const shadowGeo = new THREE.PlaneGeometry(3.0, 4.9);
  shadowGeo.rotateX(-Math.PI / 2);
  disposables.push(shadowGeo);
  const shadowMesh = new THREE.Mesh(shadowGeo, mats.shadowDecal);
  shadowMesh.position.y = 0.015;
  root.add(shadowMesh);

  const bodyMat = new THREE.MeshPhysicalMaterial({
    color: colorHex,
    roughness: 0.28,
    metalness: 0.16,
    clearcoat: 0.85,
    clearcoatRoughness: 0.12,
  });
  const roofMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.34,
    metalness: 0.08,
  });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x1e3a5f,
    roughness: 0.1,
    metalness: 0.2,
    clearcoat: 1.0,
  });
  const trimMat = new THREE.MeshStandardMaterial({
    color: 0x263238,
    roughness: 0.78,
    metalness: 0.15,
  });
  const tireMat = new THREE.MeshStandardMaterial({
    color: 0x1f2937,
    roughness: 0.92,
    metalness: 0.0,
  });
  const rimMat = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    roughness: 0.25,
    metalness: 0.68,
  });
  const headMat = new THREE.MeshStandardMaterial({
    color: 0xfffce0,
    emissive: 0xffe066,
    emissiveIntensity: 1.1,
    roughness: 0.15,
  });
  const tailMat = new THREE.MeshStandardMaterial({
    color: 0xff2d20,
    emissive: 0xd91e18,
    emissiveIntensity: 0.6,
    roughness: 0.2,
  });
  disposables.push(bodyMat, roofMat, glassMat, trimMat, tireMat, rimMat, headMat, tailMat);

  if (variant === 'van') {
    const hullGeo = new THREE.BoxGeometry(2.04, 1.38, 4.15);
    disposables.push(hullGeo);
    const hull = new THREE.Mesh(hullGeo, bodyMat);
    hull.position.set(0, 1.08, 0);
    hull.castShadow = enableShadow;
    hull.receiveShadow = true;
    root.add(hull);

    const roofGeo = new THREE.BoxGeometry(1.94, 0.22, 3.85);
    disposables.push(roofGeo);
    const roof = new THREE.Mesh(roofGeo, roofMat);
    roof.position.set(0, 1.84, 0.02);
    roof.castShadow = enableShadow;
    root.add(roof);

    // Front windshield facing +Z (toward player)
    const frontWinGeo = new THREE.BoxGeometry(1.76, 0.62, 0.12);
    disposables.push(frontWinGeo);
    const fWin = new THREE.Mesh(frontWinGeo, glassMat);
    fWin.position.set(0, 1.34, 2.04);
    root.add(fWin);

    const sideWinGeo = new THREE.BoxGeometry(2.08, 0.52, 2.9);
    disposables.push(sideWinGeo);
    const sWin = new THREE.Mesh(sideWinGeo, glassMat);
    sWin.position.set(0, 1.34, -0.08);
    root.add(sWin);
  } else {
    // Chunky cartoon sedan
    const lowerGeo = new THREE.BoxGeometry(2.0, 0.82, 4.05);
    disposables.push(lowerGeo);
    const lower = new THREE.Mesh(lowerGeo, bodyMat);
    lower.position.set(0, 0.82, 0);
    lower.castShadow = enableShadow;
    lower.receiveShadow = true;
    root.add(lower);

    const cabinGeo = new THREE.BoxGeometry(1.66, 0.68, 2.08);
    disposables.push(cabinGeo);
    const cabin = new THREE.Mesh(cabinGeo, bodyMat);
    cabin.position.set(0, 1.52, -0.2);
    cabin.castShadow = enableShadow;
    cabin.receiveShadow = true;
    root.add(cabin);

    const roofGeo = new THREE.BoxGeometry(1.56, 0.14, 1.88);
    disposables.push(roofGeo);
    const roof = new THREE.Mesh(roofGeo, roofMat);
    roof.position.set(0, 1.88, -0.2);
    root.add(roof);

    // Front & side windows
    const frontWinGeo = new THREE.BoxGeometry(1.48, 0.48, 0.14);
    disposables.push(frontWinGeo);
    const fWin = new THREE.Mesh(frontWinGeo, glassMat);
    fWin.position.set(0, 1.52, 0.84);
    fWin.rotation.x = -0.26;
    root.add(fWin);

    const sideWinGeo = new THREE.BoxGeometry(1.72, 0.42, 1.52);
    disposables.push(sideWinGeo);
    const sWin = new THREE.Mesh(sideWinGeo, glassMat);
    sWin.position.set(0, 1.52, -0.22);
    root.add(sWin);
  }

  // Front grille & bumpers (front faces +Z toward approaching player!)
  const bumperGeo = new THREE.BoxGeometry(2.08, 0.24, 0.2);
  const grilleGeo = new THREE.BoxGeometry(0.92, 0.26, 0.08);
  const lampGeo = new THREE.BoxGeometry(0.42, 0.2, 0.09);
  disposables.push(bumperGeo, grilleGeo, lampGeo);

  const frontBumper = new THREE.Mesh(bumperGeo, trimMat);
  frontBumper.position.set(0, 0.5, 2.02);
  root.add(frontBumper);

  const rearBumper = new THREE.Mesh(bumperGeo, trimMat);
  rearBumper.position.set(0, 0.5, -2.02);
  root.add(rearBumper);

  const grille = new THREE.Mesh(grilleGeo, trimMat);
  grille.position.set(0, 0.72, 2.06);
  root.add(grille);

  for (const s of [-1, 1]) {
    const hl = new THREE.Mesh(lampGeo, headMat);
    hl.position.set(s * 0.68, 0.86, 2.05);
    root.add(hl);

    const tl = new THREE.Mesh(lampGeo, tailMat);
    tl.position.set(s * 0.68, 0.86, -2.05);
    root.add(tl);
  }

  // 4 rotating cartoon wheels
  const wheelGeo = new THREE.CylinderGeometry(0.42, 0.42, 0.34, 14);
  wheelGeo.rotateZ(Math.PI / 2);
  const rimGeo = new THREE.CylinderGeometry(0.24, 0.24, 0.37, 10);
  rimGeo.rotateZ(Math.PI / 2);
  disposables.push(wheelGeo, rimGeo);

  const wheels: THREE.Object3D[] = [];
  const wheelCoords: Array<[number, number]> = [
    [-1.02, 1.24],
    [1.02, 1.24],
    [-1.02, -1.24],
    [1.02, -1.24],
  ];

  for (const [wx, wz] of wheelCoords) {
    const wg = new THREE.Group();
    wg.position.set(wx, 0.42, wz);
    const tire = new THREE.Mesh(wheelGeo, tireMat);
    tire.castShadow = enableShadow;
    wg.add(tire);
    const rim = new THREE.Mesh(rimGeo, rimMat);
    wg.add(rim);
    root.add(wg);
    wheels.push(wg);
  }

  return {
    root,
    bodyMat,
    wheels,
    dispose: () => {
      disposables.forEach((d) => d.dispose());
    },
  };
}

export interface GoldCoinRig {
  root: THREE.Group;
  spinner: THREE.Group;
  dispose: () => void;
}

/**
 * Shiny chunky cartoon gold coin grounded with a floating contact shadow beneath.
 * Composite multi-part build: outer metallic rim, recessed inner disc, raised center star bar.
 */
export function createGoldCoin(
  mats: SharedMaterials,
  enableShadow: boolean,
): GoldCoinRig {
  const root = new THREE.Group();
  const spinner = new THREE.Group();
  spinner.position.y = 1.15;
  root.add(spinner);

  const disposables: Array<{ dispose: () => void }> = [];

  // Subtle floating ground contact shadow directly on the road
  const shadowGeo = new THREE.PlaneGeometry(1.5, 1.5);
  shadowGeo.rotateX(-Math.PI / 2);
  disposables.push(shadowGeo);
  const shadow = new THREE.Mesh(shadowGeo, mats.shadowDecal);
  shadow.position.y = 0.02;
  root.add(shadow);

  const rimMat = new THREE.MeshPhysicalMaterial({
    color: 0xffd43b,
    emissive: 0xd97706,
    emissiveIntensity: 0.25,
    metalness: 0.85,
    roughness: 0.18,
    clearcoat: 0.9,
    clearcoatRoughness: 0.12,
  });
  const faceMat = new THREE.MeshStandardMaterial({
    color: 0xf59e0b,
    emissive: 0xb45309,
    emissiveIntensity: 0.2,
    metalness: 0.72,
    roughness: 0.34,
  });
  const starMat = new THREE.MeshStandardMaterial({
    color: 0xfff3a1,
    emissive: 0xfacc15,
    emissiveIntensity: 0.35,
    metalness: 0.65,
    roughness: 0.2,
  });
  disposables.push(rimMat, faceMat, starMat);

  // Outer thick gold coin body
  const rimGeo = new THREE.CylinderGeometry(0.68, 0.68, 0.18, 18);
  rimGeo.rotateX(Math.PI / 2);
  disposables.push(rimGeo);
  const outer = new THREE.Mesh(rimGeo, rimMat);
  outer.castShadow = enableShadow;
  spinner.add(outer);

  // Recessed inner discs on front & back
  const innerGeo = new THREE.CylinderGeometry(0.5, 0.5, 0.2, 16);
  innerGeo.rotateX(Math.PI / 2);
  disposables.push(innerGeo);
  const inner = new THREE.Mesh(innerGeo, faceMat);
  spinner.add(inner);

  // Raised glowing emblem diamond/bar on both faces so rotation gleams clearly
  const barGeo = new THREE.BoxGeometry(0.24, 0.58, 0.24);
  disposables.push(barGeo);
  const bar = new THREE.Mesh(barGeo, starMat);
  spinner.add(bar);

  const crossGeo = new THREE.BoxGeometry(0.52, 0.18, 0.23);
  disposables.push(crossGeo);
  const cross = new THREE.Mesh(crossGeo, starMat);
  spinner.add(cross);

  return {
    root,
    spinner,
    dispose: () => {
      disposables.forEach((d) => d.dispose());
    },
  };
}
