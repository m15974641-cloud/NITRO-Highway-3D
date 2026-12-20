export type WheelStyleId = 'classic' | 'star' | 'mesh' | 'turbine' | 'gold' | 'neon';
export type NitroColorId =
  | 'blue'
  | 'orange'
  | 'pink'
  | 'green'
  | 'purple'
  | 'white'
  | 'red'
  | 'gold';
export type WrapId =
  | 'factory'
  | 'chameleon-sunset'
  | 'chameleon-aurora'
  | 'chameleon-prism'
  | 'chameleon-galaxy'
  | 'pearl-white'
  | 'matte-black'
  | 'candy-red'
  | 'electric-blue'
  | 'emerald'
  | 'neon-lime'
  | 'sunset-orange'
  | 'cyber-pink'
  | 'royal-purple'
  | 'liquid-gold'
  | 'ice-cyan';

export interface WheelSpec {
  id: WheelStyleId;
  name: string;
  tagline: string;
  spokeCount: number;
  rimColor: number;
  accentColor: number;
  rimHex: string;
  accentHex: string;
  useCarRim?: boolean;
  emissive?: boolean;
  angled?: boolean;
}

export interface NitroSpec {
  id: NitroColorId;
  name: string;
  outerColor: number;
  coreColor: number;
  outerHex: string;
  coreHex: string;
}

export interface WrapSpec {
  id: WrapId;
  name: string;
  dynamic?: boolean;
  color?: number;
  swatch: string;
  roughness?: number;
  metalness?: number;
  hueRange?: [number, number]; // for dynamic chameleon wraps
  sat?: number;
  light?: number;
  speed?: number;
}

export interface CarCustomization {
  wheelId: WheelStyleId;
  nitroId: NitroColorId;
  wrapId: WrapId;
}

export const DEFAULT_CUSTOMIZATION: CarCustomization = {
  wheelId: 'classic',
  nitroId: 'blue',
  wrapId: 'factory',
};

export const WHEEL_CATALOG: WheelSpec[] = [
  {
    id: 'classic',
    name: 'Classic Cross',
    tagline: 'Factory alloy',
    spokeCount: 4,
    rimColor: 0xe2e8f0,
    accentColor: 0x334155,
    rimHex: '#e2e8f0',
    accentHex: '#334155',
    useCarRim: true,
  },
  {
    id: 'star',
    name: 'Star 5-Spoke',
    tagline: 'Sport street rim',
    spokeCount: 5,
    rimColor: 0xf8fafc,
    accentColor: 0x0f172a,
    rimHex: '#f8fafc',
    accentHex: '#0f172a',
  },
  {
    id: 'mesh',
    name: 'Deep Mesh',
    tagline: 'Track motorsport',
    spokeCount: 8,
    rimColor: 0x94a3b8,
    accentColor: 0x1e293b,
    rimHex: '#94a3b8',
    accentHex: '#1e293b',
  },
  {
    id: 'turbine',
    name: 'Aero Turbine',
    tagline: 'Directional blades',
    spokeCount: 6,
    rimColor: 0x334155,
    accentColor: 0x38bdf8,
    rimHex: '#334155',
    accentHex: '#38bdf8',
    angled: true,
  },
  {
    id: 'gold',
    name: 'Gold Forged',
    tagline: 'Luxury billet',
    spokeCount: 6,
    rimColor: 0xfbbf24,
    accentColor: 0x78350f,
    rimHex: '#fbbf24',
    accentHex: '#78350f',
  },
  {
    id: 'neon',
    name: 'Neon Ring',
    tagline: 'Glowing LED rim',
    spokeCount: 5,
    rimColor: 0x0f172a,
    accentColor: 0x22d3ee,
    rimHex: '#0f172a',
    accentHex: '#22d3ee',
    emissive: true,
  },
];

export const NITRO_CATALOG: NitroSpec[] = [
  {
    id: 'blue',
    name: 'Electric Blue',
    outerColor: 0x38bdf8,
    coreColor: 0xe0f2fe,
    outerHex: '#38bdf8',
    coreHex: '#e0f2fe',
  },
  {
    id: 'orange',
    name: 'Solar Fire',
    outerColor: 0xf97316,
    coreColor: 0xfef08a,
    outerHex: '#f97316',
    coreHex: '#fef08a',
  },
  {
    id: 'pink',
    name: 'Plasma Pink',
    outerColor: 0xec4899,
    coreColor: 0xfce7f3,
    outerHex: '#ec4899',
    coreHex: '#fce7f3',
  },
  {
    id: 'green',
    name: 'Toxic Lime',
    outerColor: 0x84cc16,
    coreColor: 0xecfccb,
    outerHex: '#84cc16',
    coreHex: '#ecfccb',
  },
  {
    id: 'purple',
    name: 'Hyper Violet',
    outerColor: 0xa855f7,
    coreColor: 0xf3e8ff,
    outerHex: '#a855f7',
    coreHex: '#f3e8ff',
  },
  {
    id: 'red',
    name: 'Crimson Jet',
    outerColor: 0xef4444,
    coreColor: 0xfee2e2,
    outerHex: '#ef4444',
    coreHex: '#fee2e2',
  },
  {
    id: 'gold',
    name: 'Royal Gold',
    outerColor: 0xf59e0b,
    coreColor: 0xfffbeb,
    outerHex: '#f59e0b',
    coreHex: '#fffbeb',
  },
  {
    id: 'white',
    name: 'Ice White',
    outerColor: 0xcbd5e1,
    coreColor: 0xffffff,
    outerHex: '#cbd5e1',
    coreHex: '#ffffff',
  },
];

export const WRAP_CATALOG: WrapSpec[] = [
  {
    id: 'factory',
    name: 'Factory',
    swatch: 'linear-gradient(135deg, #94a3b8 0%, #e2e8f0 100%)',
  },
  // Animated colour-changing chameleon wraps!
  {
    id: 'chameleon-prism',
    name: 'Prism Shift',
    dynamic: true,
    swatch: 'linear-gradient(135deg, #f43f5e 0%, #facc15 28%, #22c55e 55%, #3b82f6 80%, #a855f7 100%)',
    roughness: 0.12,
    metalness: 0.65,
    hueRange: [0, 1],
    sat: 0.92,
    light: 0.54,
    speed: 0.16,
  },
  {
    id: 'chameleon-sunset',
    name: 'Sunset Flip',
    dynamic: true,
    swatch: 'linear-gradient(135deg, #fbbf24 0%, #f97316 45%, #ec4899 100%)',
    roughness: 0.12,
    metalness: 0.62,
    hueRange: [0.92, 1.14], // pink -> red -> orange -> gold
    sat: 0.92,
    light: 0.55,
    speed: 0.28,
  },
  {
    id: 'chameleon-aurora',
    name: 'Aurora Flip',
    dynamic: true,
    swatch: 'linear-gradient(135deg, #22d3ee 0%, #10b981 50%, #3b82f6 100%)',
    roughness: 0.12,
    metalness: 0.65,
    hueRange: [0.42, 0.62], // emerald -> cyan -> blue
    sat: 0.9,
    light: 0.5,
    speed: 0.26,
  },
  {
    id: 'chameleon-galaxy',
    name: 'Galaxy Fade',
    dynamic: true,
    swatch: 'linear-gradient(135deg, #4f46e5 0%, #9333ea 50%, #f43f5e 100%)',
    roughness: 0.11,
    metalness: 0.68,
    hueRange: [0.68, 0.95], // indigo -> violet -> magenta
    sat: 0.88,
    light: 0.52,
    speed: 0.24,
  },
  // Rich solid / metallic wraps
  {
    id: 'pearl-white',
    name: 'Pearl White',
    color: 0xf8fafc,
    swatch: '#f8fafc',
    roughness: 0.16,
    metalness: 0.28,
  },
  {
    id: 'matte-black',
    name: 'Stealth Black',
    color: 0x111827,
    swatch: '#111827',
    roughness: 0.62,
    metalness: 0.35,
  },
  {
    id: 'candy-red',
    name: 'Candy Red',
    color: 0xef4444,
    swatch: '#ef4444',
    roughness: 0.14,
    metalness: 0.55,
  },
  {
    id: 'electric-blue',
    name: 'Electric Blue',
    color: 0x2563eb,
    swatch: '#2563eb',
    roughness: 0.14,
    metalness: 0.58,
  },
  {
    id: 'emerald',
    name: 'Emerald',
    color: 0x10b981,
    swatch: '#10b981',
    roughness: 0.14,
    metalness: 0.55,
  },
  {
    id: 'neon-lime',
    name: 'Neon Lime',
    color: 0x84cc16,
    swatch: '#84cc16',
    roughness: 0.18,
    metalness: 0.35,
  },
  {
    id: 'sunset-orange',
    name: 'Sunset Orange',
    color: 0xf97316,
    swatch: '#f97316',
    roughness: 0.16,
    metalness: 0.45,
  },
  {
    id: 'cyber-pink',
    name: 'Cyber Pink',
    color: 0xec4899,
    swatch: '#ec4899',
    roughness: 0.14,
    metalness: 0.5,
  },
  {
    id: 'royal-purple',
    name: 'Royal Purple',
    color: 0x9333ea,
    swatch: '#9333ea',
    roughness: 0.14,
    metalness: 0.58,
  },
  {
    id: 'liquid-gold',
    name: 'Liquid Gold',
    color: 0xf59e0b,
    swatch: 'linear-gradient(135deg, #fde047 0%, #f59e0b 65%, #b45309 100%)',
    roughness: 0.12,
    metalness: 0.85,
  },
  {
    id: 'ice-cyan',
    name: 'Ice Cyan',
    color: 0x06b6d4,
    swatch: '#06b6d4',
    roughness: 0.14,
    metalness: 0.58,
  },
];

export function getWheelById(id: string): WheelSpec {
  return WHEEL_CATALOG.find((w) => w.id === id) ?? WHEEL_CATALOG[0];
}

export function getNitroById(id: string): NitroSpec {
  return NITRO_CATALOG.find((n) => n.id === id) ?? NITRO_CATALOG[0];
}

export function getWrapById(id: string): WrapSpec {
  return WRAP_CATALOG.find((w) => w.id === id) ?? WRAP_CATALOG[0];
}
