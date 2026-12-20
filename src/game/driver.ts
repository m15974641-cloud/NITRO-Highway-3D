export type SuitId =
  | 'apex-red'
  | 'ocean-blue'
  | 'solar-gold'
  | 'stealth-carbon'
  | 'emerald-pro'
  | 'neon-cyber'
  | 'sunset-flame'
  | 'arctic-white';

export type HelmetId =
  | 'classic-white'
  | 'crimson-aero'
  | 'cobalt-carbon'
  | 'viper-lime'
  | 'gold-mirror'
  | 'cyber-pink'
  | 'royal-purple'
  | 'stealth-matte';

export type GlovesId =
  | 'grip-black'
  | 'fire-red'
  | 'ice-cyan'
  | 'volt-yellow'
  | 'royal-gold'
  | 'hot-pink';

export type ShoesId =
  | 'track-white'
  | 'turbo-red'
  | 'volt-lime'
  | 'electric-blue'
  | 'carbon-black'
  | 'gold-trophy';

export interface DriverSuitSpec {
  id: SuitId;
  name: string;
  tagline: string;
  primaryColor: number;
  secondaryColor: number;
  beltColor: number;
  primaryHex: string;
  secondaryHex: string;
}

export interface DriverHelmetSpec {
  id: HelmetId;
  name: string;
  tagline: string;
  shellColor: number;
  stripeColor: number;
  visorColor: number;
  shellHex: string;
  stripeHex: string;
  visorHex: string;
  mirrorVisor?: boolean;
}

export interface DriverGlovesSpec {
  id: GlovesId;
  name: string;
  color: number;
  cuffColor: number;
  hex: string;
  cuffHex: string;
}

export interface DriverShoesSpec {
  id: ShoesId;
  name: string;
  color: number;
  soleColor: number;
  accentColor: number;
  hex: string;
  soleHex: string;
  accentHex: string;
}

export interface DriverGear {
  suitId: SuitId;
  helmetId: HelmetId;
  glovesId: GlovesId;
  shoesId: ShoesId;
}

export const DEFAULT_DRIVER_GEAR: DriverGear = {
  suitId: 'apex-red',
  helmetId: 'classic-white',
  glovesId: 'fire-red',
  shoesId: 'turbo-red',
};

export const DRIVER_SUITS: DriverSuitSpec[] = [
  {
    id: 'apex-red',
    name: 'Apex Red',
    tagline: 'Team GP suit',
    primaryColor: 0xdc2626,
    secondaryColor: 0xf8fafc,
    beltColor: 0x0f172a,
    primaryHex: '#dc2626',
    secondaryHex: '#f8fafc',
  },
  {
    id: 'ocean-blue',
    name: 'Ocean Blue',
    tagline: 'Pro touring kit',
    primaryColor: 0x1d4ed8,
    secondaryColor: 0x38bdf8,
    beltColor: 0x0f172a,
    primaryHex: '#1d4ed8',
    secondaryHex: '#38bdf8',
  },
  {
    id: 'solar-gold',
    name: 'Solar Gold',
    tagline: 'Champion Edition',
    primaryColor: 0xd97706,
    secondaryColor: 0xfef08a,
    beltColor: 0x1e293b,
    primaryHex: '#d97706',
    secondaryHex: '#fef08a',
  },
  {
    id: 'stealth-carbon',
    name: 'Stealth Carbon',
    tagline: 'Night ops suit',
    primaryColor: 0x1e293b,
    secondaryColor: 0x22d3ee,
    beltColor: 0x0f172a,
    primaryHex: '#1e293b',
    secondaryHex: '#22d3ee',
  },
  {
    id: 'emerald-pro',
    name: 'Emerald Pro',
    tagline: 'Track green',
    primaryColor: 0x059669,
    secondaryColor: 0xf8fafc,
    beltColor: 0x064e3b,
    primaryHex: '#059669',
    secondaryHex: '#f8fafc',
  },
  {
    id: 'neon-cyber',
    name: 'Neon Cyber',
    tagline: 'Synthwave racer',
    primaryColor: 0x7c3aed,
    secondaryColor: 0xf43f5e,
    beltColor: 0x0f172a,
    primaryHex: '#7c3aed',
    secondaryHex: '#f43f5e',
  },
  {
    id: 'sunset-flame',
    name: 'Sunset Flame',
    tagline: 'Drift outlaw',
    primaryColor: 0xea580c,
    secondaryColor: 0x111827,
    beltColor: 0xfacc15,
    primaryHex: '#ea580c',
    secondaryHex: '#111827',
  },
  {
    id: 'arctic-white',
    name: 'Arctic White',
    tagline: 'Factory test suit',
    primaryColor: 0xf1f5f9,
    secondaryColor: 0xef4444,
    beltColor: 0x1e293b,
    primaryHex: '#f1f5f9',
    secondaryHex: '#ef4444',
  },
];

export const DRIVER_HELMETS: DriverHelmetSpec[] = [
  {
    id: 'classic-white',
    name: 'Classic White',
    tagline: 'Clean visor',
    shellColor: 0xf8fafc,
    stripeColor: 0xef4444,
    visorColor: 0x0f172a,
    shellHex: '#f8fafc',
    stripeHex: '#ef4444',
    visorHex: '#0f172a',
  },
  {
    id: 'crimson-aero',
    name: 'Crimson Aero',
    tagline: 'Smoke shield',
    shellColor: 0xdc2626,
    stripeColor: 0xfbbf24,
    visorColor: 0x111827,
    shellHex: '#dc2626',
    stripeHex: '#fbbf24',
    visorHex: '#111827',
  },
  {
    id: 'cobalt-carbon',
    name: 'Cobalt Carbon',
    tagline: 'Blue mirror',
    shellColor: 0x1d4ed8,
    stripeColor: 0xf8fafc,
    visorColor: 0x38bdf8,
    shellHex: '#1d4ed8',
    stripeHex: '#f8fafc',
    visorHex: '#38bdf8',
    mirrorVisor: true,
  },
  {
    id: 'viper-lime',
    name: 'Viper Lime',
    tagline: 'Hi-vis track',
    shellColor: 0x84cc16,
    stripeColor: 0x0f172a,
    visorColor: 0x1e293b,
    shellHex: '#84cc16',
    stripeHex: '#0f172a',
    visorHex: '#1e293b',
  },
  {
    id: 'gold-mirror',
    name: 'Gold Mirror',
    tagline: 'Iridium visor',
    shellColor: 0x111827,
    stripeColor: 0xfbbf24,
    visorColor: 0xf59e0b,
    shellHex: '#111827',
    stripeHex: '#fbbf24',
    visorHex: '#f59e0b',
    mirrorVisor: true,
  },
  {
    id: 'cyber-pink',
    name: 'Cyber Pink',
    tagline: 'Neon visor',
    shellColor: 0xec4899,
    stripeColor: 0x22d3ee,
    visorColor: 0x67e8f9,
    shellHex: '#ec4899',
    stripeHex: '#22d3ee',
    visorHex: '#67e8f9',
    mirrorVisor: true,
  },
  {
    id: 'royal-purple',
    name: 'Royal Purple',
    tagline: 'Chrome tint',
    shellColor: 0x7e22ce,
    stripeColor: 0xfef08a,
    visorColor: 0xa855f7,
    shellHex: '#7e22ce',
    stripeHex: '#fef08a',
    visorHex: '#a855f7',
    mirrorVisor: true,
  },
  {
    id: 'stealth-matte',
    name: 'Stealth Matte',
    tagline: 'Dark tinted',
    shellColor: 0x1f2937,
    stripeColor: 0xef4444,
    visorColor: 0x030712,
    shellHex: '#1f2937',
    stripeHex: '#ef4444',
    visorHex: '#030712',
  },
];

export const DRIVER_GLOVES: DriverGlovesSpec[] = [
  {
    id: 'grip-black',
    name: 'Grip Black',
    color: 0x1e293b,
    cuffColor: 0xf8fafc,
    hex: '#1e293b',
    cuffHex: '#f8fafc',
  },
  {
    id: 'fire-red',
    name: 'Fire Red',
    color: 0xef4444,
    cuffColor: 0x111827,
    hex: '#ef4444',
    cuffHex: '#111827',
  },
  {
    id: 'ice-cyan',
    name: 'Ice Cyan',
    color: 0x06b6d4,
    cuffColor: 0x0f172a,
    hex: '#06b6d4',
    cuffHex: '#0f172a',
  },
  {
    id: 'volt-yellow',
    name: 'Volt Yellow',
    color: 0xeab308,
    cuffColor: 0x111827,
    hex: '#eab308',
    cuffHex: '#111827',
  },
  {
    id: 'royal-gold',
    name: 'Royal Gold',
    color: 0xf59e0b,
    cuffColor: 0xfef3c7,
    hex: '#f59e0b',
    cuffHex: '#fef3c7',
  },
  {
    id: 'hot-pink',
    name: 'Hot Pink',
    color: 0xec4899,
    cuffColor: 0x1e1b4b,
    hex: '#ec4899',
    cuffHex: '#1e1b4b',
  },
];

export const DRIVER_SHOES: DriverShoesSpec[] = [
  {
    id: 'track-white',
    name: 'Track White',
    color: 0xf8fafc,
    soleColor: 0x0f172a,
    accentColor: 0xef4444,
    hex: '#f8fafc',
    soleHex: '#0f172a',
    accentHex: '#ef4444',
  },
  {
    id: 'turbo-red',
    name: 'Turbo Red',
    color: 0xdc2626,
    soleColor: 0xf8fafc,
    accentColor: 0xfbbf24,
    hex: '#dc2626',
    soleHex: '#f8fafc',
    accentHex: '#fbbf24',
  },
  {
    id: 'volt-lime',
    name: 'Volt Lime',
    color: 0x84cc16,
    soleColor: 0x111827,
    accentColor: 0xf8fafc,
    hex: '#84cc16',
    soleHex: '#111827',
    accentHex: '#f8fafc',
  },
  {
    id: 'electric-blue',
    name: 'Electric Blue',
    color: 0x2563eb,
    soleColor: 0xf8fafc,
    accentColor: 0x38bdf8,
    hex: '#2563eb',
    soleHex: '#f8fafc',
    accentHex: '#38bdf8',
  },
  {
    id: 'carbon-black',
    name: 'Carbon Black',
    color: 0x111827,
    soleColor: 0xef4444,
    accentColor: 0x64748b,
    hex: '#111827',
    soleHex: '#ef4444',
    accentHex: '#64748b',
  },
  {
    id: 'gold-trophy',
    name: 'Gold Trophy',
    color: 0xf59e0b,
    soleColor: 0x1e293b,
    accentColor: 0xfef08a,
    hex: '#f59e0b',
    soleHex: '#1e293b',
    accentHex: '#fef08a',
  },
];

export function getSuitById(id: string): DriverSuitSpec {
  return DRIVER_SUITS.find((s) => s.id === id) ?? DRIVER_SUITS[0];
}

export function getHelmetById(id: string): DriverHelmetSpec {
  return DRIVER_HELMETS.find((h) => h.id === id) ?? DRIVER_HELMETS[0];
}

export function getGlovesById(id: string): DriverGlovesSpec {
  return DRIVER_GLOVES.find((g) => g.id === id) ?? DRIVER_GLOVES[0];
}

export function getShoesById(id: string): DriverShoesSpec {
  return DRIVER_SHOES.find((s) => s.id === id) ?? DRIVER_SHOES[0];
}
