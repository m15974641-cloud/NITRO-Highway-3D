import {
  Car,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Home,
  Pause,
  Play,
  RotateCcw,
  Smartphone,
  SunMedium,
  Warehouse,
  Zap,
} from 'lucide-react';
import {
  CAMERA_PRESETS,
  SKY_MOODS,
  type CameraPresetId,
  type SkyMoodId,
} from '../scene/constants';

interface ControlDockProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
  playing: boolean;
  onTogglePlaying: () => void;
  speedKmh: number;
  maxSpeedKmh: number;
  onChangeSpeed: (value: number) => void;
  steeringSensitivity: number;
  onChangeSensitivity: (value: number) => void;
  isBoosting: boolean;
  onBoostActive: (active: boolean) => void;
  cameraPreset: CameraPresetId;
  onSelectCamera: (preset: CameraPresetId) => void;
  skyMood: SkyMoodId;
  onSelectMood: (mood: SkyMoodId) => void;
  autoCycle: boolean;
  onToggleAutoCycle: () => void;
  showCar: boolean;
  onToggleCar: () => void;
  showMobileControls: boolean;
  onToggleMobileControls: () => void;
  onReset: () => void;
  onOpenGarage: () => void;
  onOpenMenu: () => void;
  onTouchSteer: (dir: -1 | 0 | 1) => void;
}

const CAMERA_IDS: CameraPresetId[] = ['chase', 'overview', 'low', 'orbit'];
const MOOD_IDS: SkyMoodId[] = ['day', 'sunset', 'breezy'];

const MOOD_SWATCH: Record<SkyMoodId, string> = {
  day: '#2b95f6',
  sunset: '#ff8a65',
  breezy: '#2dd4bf',
};

export function ControlDock({
  collapsed,
  onToggleCollapse,
  playing,
  onTogglePlaying,
  speedKmh,
  maxSpeedKmh,
  onChangeSpeed,
  steeringSensitivity,
  onChangeSensitivity,
  isBoosting,
  onBoostActive,
  cameraPreset,
  onSelectCamera,
  skyMood,
  onSelectMood,
  autoCycle,
  onToggleAutoCycle,
  showCar,
  onToggleCar,
  showMobileControls,
  onToggleMobileControls,
  onReset,
  onOpenGarage,
  onOpenMenu,
  onTouchSteer,
}: ControlDockProps) {
  return (
    <div
      className={`pointer-events-none fixed bottom-4 left-1/2 z-20 flex w-[min(1080px,96vw)] -translate-x-1/2 flex-col items-center transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
        collapsed ? 'translate-y-[calc(100%-36px)]' : 'translate-y-0'
      }`}
    >
      {/* Collapse / Expand toggle tab attached to top edge */}
      <button
        type="button"
        onClick={onToggleCollapse}
        aria-expanded={!collapsed}
        aria-label={collapsed ? 'Show controls' : 'Hide controls'}
        className="pointer-events-auto flex items-center gap-1.5 rounded-t-xl border border-b-0 border-white/60 bg-[rgba(255,255,255,0.92)] px-4 py-1.5 text-xs font-semibold text-slate-700 shadow-[0_-4px_18px_rgba(15,23,42,0.12)] transition-colors hover:bg-white hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-500 whitespace-nowrap shrink-0 cursor-pointer"
      >
        {collapsed ? (
          <>
            <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Show Controls</span>
          </>
        ) : (
          <>
            <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Hide Controls</span>
          </>
        )}
      </button>

      {/* Main consolidated bottom dock — no backdrop-filter over WebGL */}
      <div className="pointer-events-auto flex w-full flex-wrap items-center justify-between gap-x-4 gap-y-2.5 rounded-2xl border border-white/70 bg-[rgba(255,255,255,0.92)] px-4 py-3 text-slate-800 shadow-[0_14px_38px_rgba(15,23,42,0.2)]">
        {/* Play / Pause + Speed Slider */}
        <div className="flex min-w-[205px] items-center gap-3">
          <button
            type="button"
            onClick={onTogglePlaying}
            aria-label={playing ? 'Pause highway scroll' : 'Play highway scroll'}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-500 text-white shadow-sm transition-colors hover:bg-amber-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-600 cursor-pointer"
          >
            {playing ? (
              <Pause className="h-4 w-4 fill-current" aria-hidden="true" />
            ) : (
              <Play className="h-4 w-4 translate-x-0.5 fill-current" aria-hidden="true" />
            )}
          </button>

          <label className="flex flex-1 flex-col gap-1">
            <span className="flex items-center justify-between text-[11px] font-semibold text-slate-600">
              <span>Speed</span>
              <span className="font-mono tabular-nums text-slate-900">
                {speedKmh} km/h
              </span>
            </span>
            <input
              type="range"
              min={0}
              max={maxSpeedKmh}
              step={2}
              value={Math.min(speedKmh, maxSpeedKmh)}
              onChange={(e) => onChangeSpeed(Number(e.target.value))}
              className="highway-slider w-28 sm:w-32"
            />
          </label>

          {/* Steering Sensitivity Slider */}
          <label className="flex flex-col gap-1">
            <span className="flex items-center justify-between gap-2 text-[11px] font-semibold text-slate-600">
              <span>Sens</span>
              <span className="font-mono tabular-nums text-slate-900">
                {steeringSensitivity.toFixed(1)}×
              </span>
            </span>
            <input
              type="range"
              min={0.5}
              max={2.0}
              step={0.1}
              value={steeringSensitivity}
              onChange={(e) => onChangeSensitivity(Number(e.target.value))}
              className="highway-slider w-20"
            />
          </label>
        </div>

        <div className="hidden h-7 w-px bg-slate-200 lg:block" aria-hidden="true" />

        {/* Camera preset segmented buttons */}
        <div
          className="flex items-center gap-1 rounded-xl bg-slate-900/[0.06] p-1"
          role="group"
          aria-label="Camera views"
        >
          {CAMERA_IDS.map((id) => {
            const active = cameraPreset === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onSelectCamera(id)}
                className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-amber-500 ${
                  active
                    ? 'bg-slate-900 text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {CAMERA_PRESETS[id].label}
              </button>
            );
          })}
        </div>

        <div className="hidden h-7 w-px bg-slate-200 lg:block" aria-hidden="true" />

        {/* Sky & Day-to-Sunset Cycle presets */}
        <div
          className="flex items-center gap-1 rounded-xl bg-slate-900/[0.06] p-1"
          role="group"
          aria-label="Sky mood"
        >
          <button
            type="button"
            onClick={onToggleAutoCycle}
            aria-pressed={autoCycle}
            className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-amber-500 ${
              autoCycle
                ? 'bg-amber-500 text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <SunMedium className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Auto Cycle</span>
          </button>

          {MOOD_IDS.map((id) => {
            const active = !autoCycle && skyMood === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onSelectMood(id)}
                className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-amber-500 ${
                  active
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <span
                  className="h-2.5 w-2.5 rounded-full border border-black/10"
                  style={{ backgroundColor: MOOD_SWATCH[id] }}
                  aria-hidden="true"
                />
                <span>{SKY_MOODS[id].label}</span>
              </button>
            );
          })}
        </div>

        {/* Car toggle + touch steer + reset */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onToggleCar}
            aria-pressed={showCar}
            className={`flex h-9 items-center gap-1.5 rounded-xl border px-3 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-amber-500 ${
              showCar
                ? 'border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100'
                : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
            }`}
          >
            <Car className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Car</span>
          </button>

          <button
            type="button"
            onClick={onToggleMobileControls}
            aria-pressed={showMobileControls}
            title="Toggle mobile touch controls"
            className={`flex h-9 items-center gap-1 rounded-xl border px-2.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-amber-500 ${
              showMobileControls
                ? 'border-emerald-300 bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
            }`}
          >
            <Smartphone className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Touch</span>
          </button>

          {showCar && (
            <>
              <button
                type="button"
                aria-label="Hold for Turbo Boost"
                onPointerDown={() => onBoostActive(true)}
                onPointerUp={() => onBoostActive(false)}
                onPointerLeave={() => onBoostActive(false)}
                onPointerCancel={() => onBoostActive(false)}
                className={`flex h-9 items-center gap-1 rounded-xl border px-3 text-xs font-extrabold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isBoosting
                    ? 'border-sky-400 bg-sky-500 text-white shadow-sm'
                    : 'border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100'
                }`}
              >
                <Zap className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                <span>Turbo</span>
              </button>

              <div
                className="flex items-center gap-0.5 rounded-xl bg-slate-900/[0.06] p-0.5"
                role="group"
                aria-label="Steer car"
              >
                <button
                  type="button"
                  aria-label="Steer left"
                  onPointerDown={() => onTouchSteer(-1)}
                  onPointerUp={() => onTouchSteer(0)}
                  onPointerLeave={() => onTouchSteer(0)}
                  onPointerCancel={() => onTouchSteer(0)}
                  className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-700 transition-colors hover:bg-white hover:text-slate-900 active:bg-amber-100 cursor-pointer"
                >
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  aria-label="Steer right"
                  onPointerDown={() => onTouchSteer(1)}
                  onPointerUp={() => onTouchSteer(0)}
                  onPointerLeave={() => onTouchSteer(0)}
                  onPointerCancel={() => onTouchSteer(0)}
                  className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-700 transition-colors hover:bg-white hover:text-slate-900 active:bg-amber-100 cursor-pointer"
                >
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </>
          )}

          <button
            type="button"
            onClick={onReset}
            aria-label="Reset car and camera view"
            title="Reset position"
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-amber-500 cursor-pointer shrink-0"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={onOpenGarage}
            aria-label="Open garage"
            title="Garage"
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-sky-200 bg-sky-50 text-sky-700 transition-colors hover:bg-sky-100 hover:text-sky-900 focus-visible:outline-2 focus-visible:outline-amber-500 cursor-pointer shrink-0"
          >
            <Warehouse className="h-3.5 w-3.5" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={onOpenMenu}
            aria-label="Main menu"
            title="Menu"
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-amber-500 cursor-pointer shrink-0"
          >
            <Home className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
