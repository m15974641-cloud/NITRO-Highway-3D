export type SkyMoodId = 'day' | 'sunset' | 'breezy';
export type CameraPresetId = 'chase' | 'overview' | 'low' | 'orbit';

export const WORLD = {
  roadWidth: 22.0,
  curbWidth: 0.78,
  shoulderWidth: 1.9,
  chunkLength: 24.0,
  chunkCount: 16,
  get totalLength() {
    return this.chunkLength * this.chunkCount; // 384m
  },
  nearZ: 48.0, // behind camera wrap threshold
  get farZ() {
    return this.nearZ - this.totalLength; // -336m
  },
  roadSurfaceY: 0.04,
  shoulderY: 0.02,
  grassY: 0.0,
  roadTileMeters: 16.0, // length in world meters of one road texture tile (2 dashes)
  grassTileMeters: 24.0,
  laneCenters: [-7.5, -2.5, 2.5, 7.5] as readonly number[], // 4 spacious highway lanes
  laneOffset: 2.5, // default starting lane (inner right lane)
  maxCarX: 8.6,
  defaultSpeedKmh: 108,
  maxSpeedKmh: 220,
} as const;

export interface SkyMoodPalette {
  id: SkyMoodId;
  label: string;
  zenith: number;
  midSky: number;
  horizon: number;
  fogColor: number;
  fogNear: number;
  fogFar: number;
  sunColor: number;
  sunHaloColor: number;
  sunIntensity: number;
  sunPosition: [number, number, number];
  hemiSky: number;
  hemiGround: number;
  hemiIntensity: number;
  rimColor: number;
  rimIntensity: number;
  exposure: number;
  cloudTop: number;
  cloudBottom: number;
  lampGlow: number;
  grassTint: number;
  mountainSnowTint: number;
  mountainRockTint: number;
  pageBg: string;
}

export const SKY_MOODS: Record<SkyMoodId, SkyMoodPalette> = {
  day: {
    id: 'day',
    label: 'Blue Sky',
    zenith: 0x1680f2,
    midSky: 0x4fb4ff,
    horizon: 0xd4f1ff,
    fogColor: 0xc8ebff,
    fogNear: 120,
    fogFar: 360,
    sunColor: 0xfff7dc,
    sunHaloColor: 0xfff0a6,
    sunIntensity: 2.35,
    sunPosition: [68, 72, -140],
    hemiSky: 0x7fd2ff,
    hemiGround: 0x62b84a,
    hemiIntensity: 1.15,
    rimColor: 0xa6e1ff,
    rimIntensity: 0.55,
    exposure: 1.08,
    cloudTop: 0xffffff,
    cloudBottom: 0xbde0ff,
    lampGlow: 0.55,
    grassTint: 0xffffff,
    mountainSnowTint: 0xffffff,
    mountainRockTint: 0xffffff,
    pageBg: '#4fb4ff',
  },
  sunset: {
    id: 'sunset',
    label: 'Golden Hour',
    zenith: 0x2d58b8,
    midSky: 0xff8a65,
    horizon: 0xffd59e,
    fogColor: 0xffc891,
    fogNear: 105,
    fogFar: 340,
    sunColor: 0xffc57a,
    sunHaloColor: 0xff9f5a,
    sunIntensity: 2.45,
    sunPosition: [-55, 28, -155],
    hemiSky: 0xffb38a,
    hemiGround: 0x5c7c3a,
    hemiIntensity: 1.05,
    rimColor: 0xffc99e,
    rimIntensity: 0.7,
    exposure: 1.06,
    cloudTop: 0xfff0db,
    cloudBottom: 0xf4978e,
    lampGlow: 1.6,
    grassTint: 0xffe6b8,
    mountainSnowTint: 0xffe9cf,
    mountainRockTint: 0xe6c7cc,
    pageBg: '#ff8a65',
  },
  breezy: {
    id: 'breezy',
    label: 'Crisp Mint',
    zenith: 0x0ea5d8,
    midSky: 0x5ee0f5,
    horizon: 0xe3fbf8,
    fogColor: 0xd6f6f3,
    fogNear: 130,
    fogFar: 375,
    sunColor: 0xffffff,
    sunHaloColor: 0xfff4c2,
    sunIntensity: 2.25,
    sunPosition: [80, 88, -110],
    hemiSky: 0x8ef0f7,
    hemiGround: 0x5bc968,
    hemiIntensity: 1.2,
    rimColor: 0xb8f8ff,
    rimIntensity: 0.5,
    exposure: 1.1,
    cloudTop: 0xffffff,
    cloudBottom: 0xc2eff2,
    lampGlow: 0.55,
    grassTint: 0xe8ffef,
    mountainSnowTint: 0xf7fffe,
    mountainRockTint: 0xd4eef2,
    pageBg: '#5ee0f5',
  },
};

export interface CameraPresetConfig {
  id: CameraPresetId;
  label: string;
  position: [number, number, number];
  target: [number, number, number];
  fov: number;
}

export const CAMERA_PRESETS: Record<CameraPresetId, CameraPresetConfig> = {
  chase: {
    id: 'chase',
    label: 'Chase',
    position: [0, 6.0, 14.8],
    target: [0, 1.9, -34],
    fov: 59,
  },
  overview: {
    id: 'overview',
    label: 'Overview',
    position: [18, 17, 22],
    target: [0, 1.5, -28],
    fov: 50,
  },
  low: {
    id: 'low',
    label: 'Low Road',
    position: [-2.4, 1.75, 11.2],
    target: [0.4, 1.8, -44],
    fov: 64,
  },
  orbit: {
    id: 'orbit',
    label: 'Orbit',
    position: [15, 9.5, 18],
    target: [0, 2.5, -14],
    fov: 52,
  },
};

export const CAR_COLORS = {
  body: 0xff3b30, // bright cartoon racing red
  stripe: 0xffe042, // sunny yellow racing stripe
  accent: 0xffffff,
  trim: 0x263238,
  glass: 0x1a3a52,
  rim: 0xf1f5f9,
  tire: 0x1f2937,
} as const;

export const OBSTACLE_CAR_COLORS = [
  0x22c55e, // candy mint green
  0x3b82f6, // bright cobalt blue
  0xfacc15, // taxi yellow
  0xf97316, // tangerine orange
  0xa855f7, // grape violet
  0xec4899, // bubble pink
  0x06b6d4, // sky cyan
] as const;

export const GAME_CONFIG = {
  maxLives: 3,
  dayCycleSeconds: 46,
  playerHalfWidth: 1.05,
  playerHalfLength: 2.15,
  obstacleHalfWidth: 1.02,
  obstacleHalfLength: 2.05,
  invulnSeconds: 1.35,
  minSpeedKmh: 28,
  coinValue: 50,
  dodgeBonus: 100,
  coinHalfWidth: 1.35,
  coinHalfLength: 2.25,
} as const;

/**
 * Rich sky/lighting keyframes for continuous smooth Day -> Golden Hour -> Sunset -> Breezy Day cycle.
 */
export const DAY_SUNSET_KEYFRAMES: SkyMoodPalette[] = [
  SKY_MOODS.day,
  SKY_MOODS.breezy,
  SKY_MOODS.day,
  {
    id: 'sunset',
    label: 'Warm Amber',
    zenith: 0x3b67c4,
    midSky: 0xffb36b,
    horizon: 0xffe4b5,
    fogColor: 0xffdcb0,
    fogNear: 112,
    fogFar: 350,
    sunColor: 0xffe0a3,
    sunHaloColor: 0xffc178,
    sunIntensity: 2.4,
    sunPosition: [18, 46, -148],
    hemiSky: 0xffd2a6,
    hemiGround: 0x619942,
    hemiIntensity: 1.08,
    rimColor: 0xffdeb8,
    rimIntensity: 0.62,
    exposure: 1.08,
    cloudTop: 0xfff8eb,
    cloudBottom: 0xf7bfa0,
    lampGlow: 0.55,
    grassTint: 0xffefc9,
    mountainSnowTint: 0xfff2db,
    mountainRockTint: 0xf0d6c2,
    pageBg: '#ffb36b',
  },
  SKY_MOODS.sunset,
  {
    id: 'sunset',
    label: 'Coral Dusk',
    zenith: 0x26286b,
    midSky: 0xd95f76,
    horizon: 0xff9e7d,
    fogColor: 0xf2967f,
    fogNear: 95,
    fogFar: 315,
    sunColor: 0xff8c61,
    sunHaloColor: 0xff6b6b,
    sunIntensity: 1.7,
    sunPosition: [-78, 12, -165],
    hemiSky: 0xd97d95,
    hemiGround: 0x344c3c,
    hemiIntensity: 0.85,
    rimColor: 0xffa69e,
    rimIntensity: 0.68,
    exposure: 0.98,
    cloudTop: 0xffd6c2,
    cloudBottom: 0xa65e8a,
    lampGlow: 2.2,
    grassTint: 0xd9b3a3,
    mountainSnowTint: 0xffd6d6,
    mountainRockTint: 0xb88fa8,
    pageBg: '#d95f76',
  },
];
