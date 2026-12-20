import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  CarFront,
  Check,
  CircleDot,
  Coins,
  Flame,
  Footprints,
  Gauge,
  Hand,
  HardHat,
  Heart,
  Lock,
  Palette,
  Play,
  Shirt,
  ShoppingBag,
  SlidersHorizontal,
  Sparkles,
  UserRound,
  Zap,
} from 'lucide-react';
import {
  CAR_CATALOG,
  EXOTIC_CAR_COUNT,
  formatCarPrice,
  NORMAL_CAR_COUNT,
  SUPER_CAR_COUNT,
  type CarCategory,
  type CarSpec,
} from '../game/cars';
import {
  NITRO_CATALOG,
  WHEEL_CATALOG,
  WRAP_CATALOG,
  type CarCustomization,
} from '../game/customization';
import {
  DRIVER_GLOVES,
  DRIVER_HELMETS,
  DRIVER_SHOES,
  DRIVER_SUITS,
  type DriverGear,
} from '../game/driver';
import { GAME_CONFIG } from '../scene/constants';

export type GarageSection = 'cars' | 'wheels' | 'nitro' | 'wrap' | 'driver';
type DriverSubTab = 'suit' | 'helmet' | 'gloves' | 'shoes';
type FilterTab = 'all' | 'normal' | 'super' | 'exotic';

interface GaragePanelProps {
  initialSection?: GarageSection;
  balance: number;
  totalCoins: number;
  ownedCarIds: string[];
  selectedCarId: string;
  previewCar: CarSpec;
  previewCustom: CarCustomization;
  driverGear: DriverGear;
  steeringSensitivity: number;
  onChangeSensitivity: (val: number) => void;
  onPreviewCar: (car: CarSpec) => void;
  onUpdateCustom: (
    carId: string,
    patch: Partial<CarCustomization>,
    previewNitro?: boolean,
  ) => void;
  onUpdateDriverGear: (patch: Partial<DriverGear>) => void;
  onFocusChange: (focus: 'car' | 'driver') => void;
  onBuyCar: (car: CarSpec) => void;
  onEquipCar: (car: CarSpec) => void;
  onBack: () => void;
  onStartRace: () => void;
}

export function GaragePanel({
  initialSection = 'cars',
  balance,
  totalCoins,
  ownedCarIds,
  selectedCarId,
  previewCar,
  previewCustom,
  driverGear,
  steeringSensitivity,
  onChangeSensitivity,
  onPreviewCar,
  onUpdateCustom,
  onUpdateDriverGear,
  onFocusChange,
  onBuyCar,
  onEquipCar,
  onBack,
  onStartRace,
}: GaragePanelProps) {
  const [section, setSection] = useState<GarageSection>(initialSection);
  const [filter, setFilter] = useState<FilterTab>('all');
  const [driverTab, setDriverTab] = useState<DriverSubTab>('suit');

  useEffect(() => {
    onFocusChange(section === 'driver' ? 'driver' : 'car');
    return () => {
      onFocusChange('car');
    };
  }, [section, onFocusChange]);

  const visibleCars =
    filter === 'all'
      ? CAR_CATALOG
      : filter === 'exotic'
        ? CAR_CATALOG.filter((c) => c.price >= 100000)
        : CAR_CATALOG.filter((c) => c.category === (filter as CarCategory));

  const isOwned = ownedCarIds.includes(previewCar.id);
  const isEquipped = selectedCarId === previewCar.id;
  const coinCost = Math.ceil(previewCar.price / GAME_CONFIG.coinValue);
  const canAfford = balance >= previewCar.price;
  const speedPct = Math.min(100, Math.round((previewCar.maxSpeedKmh / 485) * 100));
  const handlingPct = Math.min(100, Math.round((previewCar.handling / 5) * 100));
  const isSuper = previewCar.category === 'super';
  const activeWrap = WRAP_CATALOG.find((w) => w.id === previewCustom.wrapId);

  return (
    <div className="pointer-events-none fixed inset-0 z-20 flex flex-col justify-between p-3 sm:p-5">
      {/* Compact top navigation, sensitivity tuner & wallet bar */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <button
          type="button"
          onClick={onBack}
          className="pointer-events-auto flex items-center gap-2 rounded-xl border border-white/70 bg-[rgba(255,255,255,0.92)] px-4 py-2 text-sm font-bold text-slate-800 shadow-[0_6px_18px_rgba(15,23,42,0.14)] transition-colors hover:bg-white cursor-pointer whitespace-nowrap shrink-0"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back</span>
        </button>

        <div className="flex flex-wrap items-center gap-2">
          <label className="pointer-events-auto flex items-center gap-2 rounded-xl border border-white/70 bg-[rgba(255,255,255,0.92)] px-3 py-2 shadow-[0_6px_18px_rgba(15,23,42,0.14)]">
            <SlidersHorizontal className="h-3.5 w-3.5 text-slate-600 shrink-0" aria-hidden="true" />
            <span className="hidden sm:inline text-[11px] font-bold text-slate-700 whitespace-nowrap">
              Sensitivity
            </span>
            <input
              type="range"
              min={0.5}
              max={2.0}
              step={0.1}
              value={steeringSensitivity}
              onChange={(e) => onChangeSensitivity(Number(e.target.value))}
              className="highway-slider w-20 sm:w-24"
            />
            <span className="font-mono text-xs font-bold tabular-nums text-slate-900 w-8 text-right">
              {steeringSensitivity.toFixed(1)}×
            </span>
          </label>

          <div className="pointer-events-auto flex items-center gap-2.5 rounded-xl border border-white/70 bg-[rgba(255,255,255,0.92)] px-3.5 py-2 shadow-[0_6px_18px_rgba(15,23,42,0.14)]">
            <span className="font-mono text-sm sm:text-base font-bold tabular-nums text-emerald-700">
              ₹{balance.toLocaleString('en-IN')}
            </span>
            <span className="h-4 w-px bg-slate-200" aria-hidden="true" />
            <span className="flex items-center gap-1 font-mono text-xs sm:text-sm font-bold tabular-nums text-amber-600">
              <Coins className="h-4 w-4 text-amber-500" aria-hidden="true" />
              {totalCoins}
            </span>
          </div>
        </div>
      </div>

      {/* Bottom Garage showroom shelf */}
      <div className="pointer-events-auto mx-auto flex w-[min(1120px,97vw)] flex-col gap-2.5 rounded-2xl border border-white/80 bg-[rgba(255,255,255,0.95)] p-3.5 sm:p-4 shadow-[0_14px_40px_rgba(15,23,42,0.24)]">
        {/* Selected preview car specs + buy/equip action */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/80 pb-2.5">
          <div className="flex min-w-[205px] items-center gap-3">
            <span
              className="h-10 w-10 shrink-0 rounded-xl border border-black/15 shadow-inner"
              style={{
                background:
                  activeWrap && activeWrap.id !== 'factory'
                    ? activeWrap.swatch
                    : `linear-gradient(135deg, ${previewCar.bodyHex} 60%, ${previewCar.stripeHex} 100%)`,
              }}
              aria-hidden="true"
            />
            <div>
              <div className="flex items-center gap-2">
                <h2 className="font-display text-lg sm:text-xl font-extrabold leading-tight text-slate-900">
                  {section === 'driver' ? 'Driver Gear Studio' : previewCar.name}
                </h2>
                {section !== 'driver' && isSuper && (
                  <span className="flex items-center gap-0.5 rounded-md bg-amber-100 px-1.5 py-0.5 text-[10px] font-extrabold tracking-wide text-amber-800 border border-amber-300/70">
                    <Zap className="h-2.5 w-2.5 fill-amber-500 text-amber-600" aria-hidden="true" />
                    SUPER
                  </span>
                )}
              </div>
              <p className="text-[11px] font-medium text-slate-600">
                {section === 'driver' ? (
                  <span>Customize suit, helmet, gloves &amp; racing shoes</span>
                ) : (
                  <>
                    <span>{previewCar.tagline}</span>
                    <span className="mx-1.5" aria-hidden="true">·</span>
                    <span className="capitalize">{previewCar.style}</span>
                    {previewCar.price >= 100000 && (
                      <>
                        <span className="mx-1.5" aria-hidden="true">·</span>
                        <span className="font-bold text-emerald-700">{formatCarPrice(previewCar.price)}</span>
                      </>
                    )}
                  </>
                )}
              </p>
            </div>
          </div>

          {section !== 'driver' && (
            <div className="hidden md:flex flex-1 flex-wrap items-center justify-center gap-5 min-w-[220px]">
              <div className="flex w-32 flex-col gap-1">
                <div className="flex items-center justify-between text-[11px] font-semibold text-slate-600">
                  <span className="flex items-center gap-1">
                    <Gauge className="h-3 w-3 text-sky-600" aria-hidden="true" />
                    Top Speed
                  </span>
                  <span className="font-mono tabular-nums text-slate-900">
                    {previewCar.maxSpeedKmh}
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      isSuper ? 'bg-amber-500' : 'bg-sky-500'
                    }`}
                    style={{ width: `${speedPct}%` }}
                  />
                </div>
              </div>

              <div className="flex w-28 flex-col gap-1">
                <div className="flex items-center justify-between text-[11px] font-semibold text-slate-600">
                  <span>Handling</span>
                  <span className="font-mono tabular-nums text-slate-900">
                    {previewCar.handling}/5
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200">
                  <div
                    className="h-full rounded-full bg-emerald-500 transition-all duration-300"
                    style={{ width: `${handlingPct}%` }}
                  />
                </div>
              </div>

              <div className="flex flex-col items-start gap-1">
                <span className="text-[11px] font-semibold text-slate-600">Armor</span>
                <span className="flex items-center gap-0.5">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Heart
                      key={i}
                      className={`h-3.5 w-3.5 ${
                        i < previewCar.maxLives
                          ? 'fill-rose-500 text-rose-500'
                          : 'fill-slate-200 text-slate-200'
                      }`}
                      aria-hidden="true"
                    />
                  ))}
                </span>
              </div>
            </div>
          )}

          {/* Primary Buy / Equip / Drive action */}
          <div className="flex items-center gap-2">
            {isOwned || section === 'driver' ? (
              <>
                {section !== 'driver' && (
                  !isEquipped ? (
                    <button
                      type="button"
                      onClick={() => onEquipCar(previewCar)}
                      className="flex h-9 sm:h-10 items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 text-xs sm:text-sm font-bold text-slate-900 hover:bg-slate-50 cursor-pointer whitespace-nowrap shrink-0"
                    >
                      <Check className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                      <span>Select</span>
                    </button>
                  ) : (
                    <span className="flex h-9 sm:h-10 items-center gap-1.5 rounded-xl bg-emerald-50 px-3 text-xs sm:text-sm font-bold text-emerald-700 border border-emerald-200 whitespace-nowrap shrink-0">
                      <Check className="h-4 w-4" aria-hidden="true" />
                      <span>Selected</span>
                    </span>
                  )
                )}
                <button
                  type="button"
                  onClick={() => {
                    if (isOwned && section !== 'driver') {
                      onEquipCar(previewCar);
                    }
                    onStartRace();
                  }}
                  className="flex h-9 sm:h-10 items-center gap-1.5 rounded-xl bg-amber-500 px-4 sm:px-5 text-xs sm:text-sm font-bold text-white shadow-sm hover:bg-amber-600 cursor-pointer whitespace-nowrap shrink-0"
                >
                  <Play className="h-4 w-4 fill-current" aria-hidden="true" />
                  <span>Race</span>
                </button>
              </>
            ) : (
              <button
                type="button"
                disabled={!canAfford}
                onClick={() => onBuyCar(previewCar)}
                className={`flex h-9 sm:h-10 items-center gap-2 rounded-xl px-4 text-xs sm:text-sm font-bold shadow-sm transition-colors whitespace-nowrap shrink-0 ${
                  canAfford
                    ? 'bg-emerald-600 text-white hover:bg-emerald-700 cursor-pointer'
                    : 'bg-slate-200 text-slate-500 cursor-not-allowed'
                }`}
              >
                {canAfford ? (
                  <>
                    <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                    <span>
                      Buy · {formatCarPrice(previewCar.price)} ({coinCost.toLocaleString('en-IN')}c)
                    </span>
                  </>
                ) : (
                  <>
                    <Lock className="h-4 w-4" aria-hidden="true" />
                    <span>
                      {formatCarPrice(previewCar.price)} · Need {formatCarPrice(previewCar.price - balance)}
                    </span>
                  </>
                )}
              </button>
            )}
          </div>
        </div>

        {/* Garage Section Switcher: Cars | Wheels | Nitro | Wrap | Driver */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div
            className="flex items-center gap-1 overflow-x-auto rounded-xl bg-slate-900/[0.06] p-1"
            role="tablist"
            aria-label="Garage sections"
          >
            {(
              [
                ['cars', 'Cars', CarFront],
                ['wheels', 'Wheels', CircleDot],
                ['nitro', 'Nitro', Flame],
                ['wrap', 'Wrap', Palette],
                ['driver', 'Driver', UserRound],
              ] as const
            ).map(([id, label, Icon]) => {
              const active = section === id;
              return (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSection(id)}
                  className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-extrabold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? id === 'driver'
                        ? 'bg-rose-600 text-white shadow-sm'
                        : 'bg-slate-900 text-white shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{label}</span>
                </button>
              );
            })}
          </div>

          {/* Sub-filter for Cars OR Driver gear parts OR hint */}
          {section === 'cars' ? (
            <div className="flex items-center gap-1 overflow-x-auto rounded-xl bg-slate-900/[0.06] p-1">
              {(
                [
                  ['all', `All (${CAR_CATALOG.length})`],
                  ['normal', `Normal (${NORMAL_CAR_COUNT})`],
                  ['super', `Super (${SUPER_CAR_COUNT})`],
                  ['exotic', `3L–5L Exotics (${EXOTIC_CAR_COUNT})`],
                ] as Array<[FilterTab, string]>
              ).map(([tabId, label]) => {
                const active = filter === tabId;
                return (
                  <button
                    key={tabId}
                    type="button"
                    onClick={() => {
                      setFilter(tabId);
                      const nextList =
                        tabId === 'all'
                          ? CAR_CATALOG
                          : tabId === 'exotic'
                            ? CAR_CATALOG.filter((c) => c.price >= 100000)
                            : CAR_CATALOG.filter((c) => c.category === (tabId as CarCategory));
                      if (nextList.length > 0 && !nextList.some((c) => c.id === previewCar.id)) {
                        onPreviewCar(nextList[0]);
                      }
                    }}
                    className={`flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? tabId === 'exotic'
                          ? 'bg-emerald-600 text-white shadow-sm'
                          : tabId === 'super'
                            ? 'bg-amber-500 text-white shadow-sm'
                            : 'bg-white text-slate-900 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {(tabId === 'super' || tabId === 'exotic') && (
                      <Zap className="h-3 w-3" aria-hidden="true" />
                    )}
                    <span>{label}</span>
                  </button>
                );
              })}
            </div>
          ) : section === 'driver' ? (
            <div className="flex items-center gap-1 rounded-xl bg-slate-900/[0.06] p-1">
              {(
                [
                  ['suit', 'Suit', Shirt],
                  ['helmet', 'Helmet', HardHat],
                  ['gloves', 'Gloves', Hand],
                  ['shoes', 'Shoes', Footprints],
                ] as const
              ).map(([id, label, Icon]) => {
                const active = driverTab === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setDriverTab(id)}
                    className={`flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-extrabold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-white text-rose-600 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <Icon className="h-3 w-3" aria-hidden="true" />
                    <span>{label}</span>
                  </button>
                );
              })}
            </div>
          ) : (
            <span className="text-[11px] font-semibold text-slate-500">
              {section === 'nitro'
                ? 'Tap a color to preview live exhaust flames!'
                : section === 'wrap'
                  ? 'Color-changing wraps shift live on your car!'
                  : 'All custom styles saved per car'}
            </span>
          )}
        </div>

        {/* Active Shelf Content */}
        {section === 'cars' && (
          <div className="flex gap-2.5 overflow-x-auto pb-1">
            {visibleCars.map((car) => {
              const owned = ownedCarIds.includes(car.id);
              const active = previewCar.id === car.id;
              const equipped = selectedCarId === car.id;
              const superCar = car.category === 'super';

              return (
                <button
                  key={car.id}
                  type="button"
                  onClick={() => onPreviewCar(car)}
                  className={`flex min-w-[154px] shrink-0 flex-col items-start rounded-xl border p-2.5 text-left transition-all cursor-pointer ${
                    active
                      ? superCar
                        ? 'border-amber-500 bg-amber-50 shadow-sm'
                        : 'border-sky-500 bg-sky-50/70 shadow-sm'
                      : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex w-full items-center justify-between gap-1">
                    <span
                      className="h-6 w-11 rounded-lg border border-black/15"
                      style={{
                        background: `linear-gradient(125deg, ${car.bodyHex} 62%, ${car.stripeHex} 100%)`,
                      }}
                      aria-hidden="true"
                    />
                    {equipped ? (
                      <span className="text-[10px] font-bold text-emerald-700">Active</span>
                    ) : owned ? (
                      <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                    ) : superCar ? (
                      <Zap className="h-3.5 w-3.5 text-amber-500" aria-hidden="true" />
                    ) : (
                      <Lock className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                    )}
                  </div>

                  <span className="mt-1.5 w-full truncate text-xs font-extrabold text-slate-900">
                    {car.name}
                  </span>

                  <div className="mt-0.5 flex w-full items-center justify-between gap-1 text-[11px] font-mono font-bold tabular-nums">
                    <span className="text-slate-700">
                      {owned ? 'Owned' : formatCarPrice(car.price)}
                    </span>
                    <span className={superCar ? 'text-amber-700' : 'text-sky-700'}>
                      {car.maxSpeedKmh}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        )}

        {section === 'wheels' && (
          <div className="flex gap-2.5 overflow-x-auto pb-1">
            {WHEEL_CATALOG.map((wheel) => {
              const active = previewCustom.wheelId === wheel.id;
              return (
                <button
                  key={wheel.id}
                  type="button"
                  onClick={() => onUpdateCustom(previewCar.id, { wheelId: wheel.id })}
                  className={`flex min-w-[144px] shrink-0 flex-col items-start rounded-xl border p-2.5 text-left transition-all cursor-pointer ${
                    active
                      ? 'border-sky-500 bg-sky-50 shadow-sm'
                      : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex w-full items-center justify-between">
                    <span
                      className="flex h-9 w-9 items-center justify-center rounded-full border-4 shadow-inner"
                      style={{
                        backgroundColor: wheel.rimHex,
                        borderColor: wheel.emissive ? wheel.accentHex : '#1f2937',
                        boxShadow: wheel.emissive ? `0 0 10px ${wheel.accentHex}` : undefined,
                      }}
                      aria-hidden="true"
                    >
                      <span
                        className="h-2.5 w-2.5 rounded-full"
                        style={{ backgroundColor: wheel.accentHex }}
                      />
                    </span>
                    {active && <Check className="h-4 w-4 text-sky-600" aria-hidden="true" />}
                  </div>
                  <span className="mt-2 text-xs font-extrabold text-slate-900">
                    {wheel.name}
                  </span>
                  <span className="text-[11px] font-medium text-slate-500">
                    {wheel.tagline} · {wheel.spokeCount}-spoke
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {section === 'nitro' && (
          <div className="flex gap-2.5 overflow-x-auto pb-1">
            {NITRO_CATALOG.map((nitro) => {
              const active = previewCustom.nitroId === nitro.id;
              return (
                <button
                  key={nitro.id}
                  type="button"
                  onClick={() => onUpdateCustom(previewCar.id, { nitroId: nitro.id }, true)}
                  className={`flex min-w-[126px] shrink-0 flex-col items-start rounded-xl border p-2.5 text-left transition-all cursor-pointer ${
                    active
                      ? 'border-amber-500 bg-amber-50 shadow-sm'
                      : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex w-full items-center justify-between">
                    <span
                      className="h-8 w-14 rounded-lg border border-black/10 shadow-sm"
                      style={{
                        background: `linear-gradient(90deg, ${nitro.coreHex} 0%, ${nitro.outerHex} 75%)`,
                      }}
                      aria-hidden="true"
                    />
                    {active && <Check className="h-4 w-4 text-amber-600" aria-hidden="true" />}
                  </div>
                  <span className="mt-2 text-xs font-extrabold text-slate-900">
                    {nitro.name}
                  </span>
                  <span className="text-[11px] font-medium text-slate-500">
                    Turbo Flame
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {section === 'wrap' && (
          <div className="flex gap-2.5 overflow-x-auto pb-1">
            {WRAP_CATALOG.map((wrap) => {
              const active = previewCustom.wrapId === wrap.id;
              return (
                <button
                  key={wrap.id}
                  type="button"
                  onClick={() => onUpdateCustom(previewCar.id, { wrapId: wrap.id })}
                  className={`flex min-w-[124px] shrink-0 flex-col items-start rounded-xl border p-2.5 text-left transition-all cursor-pointer ${
                    active
                      ? wrap.dynamic
                        ? 'border-fuchsia-500 bg-fuchsia-50 shadow-sm'
                        : 'border-sky-500 bg-sky-50 shadow-sm'
                      : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex w-full items-center justify-between">
                    <span
                      className="h-8 w-14 rounded-lg border border-black/15 shadow-sm"
                      style={{ background: wrap.swatch }}
                      aria-hidden="true"
                    />
                    {active ? (
                      <Check className="h-4 w-4 text-fuchsia-600" aria-hidden="true" />
                    ) : wrap.dynamic ? (
                      <Sparkles className="h-3.5 w-3.5 text-fuchsia-500" aria-hidden="true" />
                    ) : null}
                  </div>
                  <span className="mt-2 text-xs font-extrabold text-slate-900 truncate w-full">
                    {wrap.name}
                  </span>
                  <span
                    className={`text-[10px] font-bold uppercase tracking-wide ${
                      wrap.dynamic ? 'text-fuchsia-600' : 'text-slate-500'
                    }`}
                  >
                    {wrap.dynamic ? 'Color Shift' : 'Solid Wrap'}
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {section === 'driver' && driverTab === 'suit' && (
          <div className="flex gap-2.5 overflow-x-auto pb-1">
            {DRIVER_SUITS.map((suit) => {
              const active = driverGear.suitId === suit.id;
              return (
                <button
                  key={suit.id}
                  type="button"
                  onClick={() => onUpdateDriverGear({ suitId: suit.id })}
                  className={`flex min-w-[138px] shrink-0 flex-col items-start rounded-xl border p-2.5 text-left transition-all cursor-pointer ${
                    active
                      ? 'border-rose-500 bg-rose-50 shadow-sm'
                      : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex w-full items-center justify-between">
                    <span
                      className="h-8 w-14 rounded-lg border border-black/15 shadow-sm"
                      style={{
                        background: `linear-gradient(120deg, ${suit.primaryHex} 58%, ${suit.secondaryHex} 100%)`,
                      }}
                      aria-hidden="true"
                    />
                    {active && <Check className="h-4 w-4 text-rose-600" aria-hidden="true" />}
                  </div>
                  <span className="mt-2 text-xs font-extrabold text-slate-900">{suit.name}</span>
                  <span className="text-[11px] font-medium text-slate-500">{suit.tagline}</span>
                </button>
              );
            })}
          </div>
        )}

        {section === 'driver' && driverTab === 'helmet' && (
          <div className="flex gap-2.5 overflow-x-auto pb-1">
            {DRIVER_HELMETS.map((helmet) => {
              const active = driverGear.helmetId === helmet.id;
              return (
                <button
                  key={helmet.id}
                  type="button"
                  onClick={() => onUpdateDriverGear({ helmetId: helmet.id })}
                  className={`flex min-w-[138px] shrink-0 flex-col items-start rounded-xl border p-2.5 text-left transition-all cursor-pointer ${
                    active
                      ? 'border-rose-500 bg-rose-50 shadow-sm'
                      : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex w-full items-center justify-between">
                    <span
                      className="relative flex h-9 w-9 items-center justify-center rounded-full border-2 shadow-sm overflow-hidden"
                      style={{
                        backgroundColor: helmet.shellHex,
                        borderColor: helmet.stripeHex,
                      }}
                      aria-hidden="true"
                    >
                      <span
                        className="absolute right-0 h-3.5 w-6 rounded-l-md"
                        style={{ backgroundColor: helmet.visorHex }}
                      />
                    </span>
                    {active && <Check className="h-4 w-4 text-rose-600" aria-hidden="true" />}
                  </div>
                  <span className="mt-2 text-xs font-extrabold text-slate-900">{helmet.name}</span>
                  <span className="text-[11px] font-medium text-slate-500">{helmet.tagline}</span>
                </button>
              );
            })}
          </div>
        )}

        {section === 'driver' && driverTab === 'gloves' && (
          <div className="flex gap-2.5 overflow-x-auto pb-1">
            {DRIVER_GLOVES.map((glove) => {
              const active = driverGear.glovesId === glove.id;
              return (
                <button
                  key={glove.id}
                  type="button"
                  onClick={() => onUpdateDriverGear({ glovesId: glove.id })}
                  className={`flex min-w-[126px] shrink-0 flex-col items-start rounded-xl border p-2.5 text-left transition-all cursor-pointer ${
                    active
                      ? 'border-rose-500 bg-rose-50 shadow-sm'
                      : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex w-full items-center justify-between">
                    <span
                      className="h-8 w-14 rounded-lg border-b-4 border-black/20 shadow-sm"
                      style={{
                        backgroundColor: glove.hex,
                        borderBottomColor: glove.cuffHex,
                      }}
                      aria-hidden="true"
                    />
                    {active && <Check className="h-4 w-4 text-rose-600" aria-hidden="true" />}
                  </div>
                  <span className="mt-2 text-xs font-extrabold text-slate-900">{glove.name}</span>
                  <span className="text-[11px] font-medium text-slate-500">Racing Gloves</span>
                </button>
              );
            })}
          </div>
        )}

        {section === 'driver' && driverTab === 'shoes' && (
          <div className="flex gap-2.5 overflow-x-auto pb-1">
            {DRIVER_SHOES.map((shoe) => {
              const active = driverGear.shoesId === shoe.id;
              return (
                <button
                  key={shoe.id}
                  type="button"
                  onClick={() => onUpdateDriverGear({ shoesId: shoe.id })}
                  className={`flex min-w-[132px] shrink-0 flex-col items-start rounded-xl border p-2.5 text-left transition-all cursor-pointer ${
                    active
                      ? 'border-rose-500 bg-rose-50 shadow-sm'
                      : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex w-full items-center justify-between">
                    <span
                      className="flex h-8 w-14 flex-col justify-end overflow-hidden rounded-lg border border-black/15 shadow-sm"
                      style={{ backgroundColor: shoe.hex }}
                      aria-hidden="true"
                    >
                      <span className="h-1 w-full" style={{ backgroundColor: shoe.accentHex }} />
                      <span className="h-2 w-full" style={{ backgroundColor: shoe.soleHex }} />
                    </span>
                    {active && <Check className="h-4 w-4 text-rose-600" aria-hidden="true" />}
                  </div>
                  <span className="mt-2 text-xs font-extrabold text-slate-900">{shoe.name}</span>
                  <span className="text-[11px] font-medium text-slate-500">Racing Boots</span>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
