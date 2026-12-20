import { CAR_CATALOG } from './cars';
import {
  DEFAULT_CUSTOMIZATION,
  type CarCustomization,
  type NitroColorId,
  type WheelStyleId,
  type WrapId,
} from './customization';
import {
  DEFAULT_DRIVER_GEAR,
  type DriverGear,
  type GlovesId,
  type HelmetId,
  type ShoesId,
  type SuitId,
} from './driver';
import type { MapId } from './maps';

const STORAGE_KEY = 'sunny-highway-3d-wallet-v1';

export interface PlayerProgress {
  balance: number; // total saved ₹
  totalCoins: number; // lifetime coins saved
  ownedCarIds: string[];
  selectedCarId: string;
  selectedMapId: MapId;
  driverName: string;
  driverGear: DriverGear;
  steeringSensitivity: number; // 0.5 to 2.0
  carCustomizations: Record<string, CarCustomization>;
}

const DEFAULT_PROGRESS: PlayerProgress = {
  balance: 150, // friendly welcome starter cash so players are close to unlocking Mint Zip!
  totalCoins: 3,
  ownedCarIds: [CAR_CATALOG[0].id],
  selectedCarId: CAR_CATALOG[0].id,
  selectedMapId: 'meadow',
  driverName: 'Racer',
  driverGear: { ...DEFAULT_DRIVER_GEAR },
  steeringSensitivity: 1.0,
  carCustomizations: {},
};

const VALID_MAPS = new Set<MapId>(['meadow', 'desert', 'snow', 'neon']);

export function getCarCustomization(
  progress: PlayerProgress,
  carId: string,
): CarCustomization {
  const saved = progress.carCustomizations[carId];
  return saved ? { ...saved } : { ...DEFAULT_CUSTOMIZATION };
}

export function loadProgress(): PlayerProgress {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return {
        ...DEFAULT_PROGRESS,
        ownedCarIds: [...DEFAULT_PROGRESS.ownedCarIds],
        driverGear: { ...DEFAULT_DRIVER_GEAR },
        carCustomizations: {},
      };
    }
    const parsed = JSON.parse(raw) as Partial<PlayerProgress>;
    const owned =
      Array.isArray(parsed.ownedCarIds) && parsed.ownedCarIds.length > 0
        ? Array.from(new Set([CAR_CATALOG[0].id, ...parsed.ownedCarIds]))
        : [...DEFAULT_PROGRESS.ownedCarIds];
    const selected =
      typeof parsed.selectedCarId === 'string' && owned.includes(parsed.selectedCarId)
        ? parsed.selectedCarId
        : CAR_CATALOG[0].id;
    const mapId =
      typeof parsed.selectedMapId === 'string' && VALID_MAPS.has(parsed.selectedMapId as MapId)
        ? (parsed.selectedMapId as MapId)
        : DEFAULT_PROGRESS.selectedMapId;
    const driverName =
      typeof parsed.driverName === 'string' && parsed.driverName.trim()
        ? parsed.driverName.trim().slice(0, 16)
        : DEFAULT_PROGRESS.driverName;
    const rawGear = (parsed.driverGear ?? {}) as Partial<DriverGear>;
    const driverGear: DriverGear = {
      suitId: (rawGear.suitId ?? DEFAULT_DRIVER_GEAR.suitId) as SuitId,
      helmetId: (rawGear.helmetId ?? DEFAULT_DRIVER_GEAR.helmetId) as HelmetId,
      glovesId: (rawGear.glovesId ?? DEFAULT_DRIVER_GEAR.glovesId) as GlovesId,
      shoesId: (rawGear.shoesId ?? DEFAULT_DRIVER_GEAR.shoesId) as ShoesId,
    };
    const sens =
      typeof parsed.steeringSensitivity === 'number' && Number.isFinite(parsed.steeringSensitivity)
        ? Math.min(2.0, Math.max(0.5, Number(parsed.steeringSensitivity.toFixed(2))))
        : DEFAULT_PROGRESS.steeringSensitivity;

    const customMap: Record<string, CarCustomization> = {};
    if (parsed.carCustomizations && typeof parsed.carCustomizations === 'object') {
      for (const [k, v] of Object.entries(parsed.carCustomizations)) {
        if (v && typeof v === 'object') {
          const entry = v as Partial<CarCustomization>;
          customMap[k] = {
            wheelId: (entry.wheelId ?? DEFAULT_CUSTOMIZATION.wheelId) as WheelStyleId,
            nitroId: (entry.nitroId ?? DEFAULT_CUSTOMIZATION.nitroId) as NitroColorId,
            wrapId: (entry.wrapId ?? DEFAULT_CUSTOMIZATION.wrapId) as WrapId,
          };
        }
      }
    }

    return {
      balance: typeof parsed.balance === 'number' && Number.isFinite(parsed.balance) ? Math.max(0, Math.floor(parsed.balance)) : DEFAULT_PROGRESS.balance,
      totalCoins: typeof parsed.totalCoins === 'number' && Number.isFinite(parsed.totalCoins) ? Math.max(0, Math.floor(parsed.totalCoins)) : DEFAULT_PROGRESS.totalCoins,
      ownedCarIds: owned,
      selectedCarId: selected,
      selectedMapId: mapId,
      driverName,
      driverGear,
      steeringSensitivity: sens,
      carCustomizations: customMap,
    };
  } catch {
    return {
      ...DEFAULT_PROGRESS,
      ownedCarIds: [...DEFAULT_PROGRESS.ownedCarIds],
      driverGear: { ...DEFAULT_DRIVER_GEAR },
      carCustomizations: {},
    };
  }
}

export function saveProgress(progress: PlayerProgress): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage quota or private mode failures
  }
}
