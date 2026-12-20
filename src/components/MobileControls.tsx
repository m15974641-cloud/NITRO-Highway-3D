import { ChevronDown, ChevronLeft, ChevronRight, ChevronUp, Zap } from 'lucide-react';

interface MobileControlsProps {
  dockCollapsed: boolean;
  isBoosting: boolean;
  onSteer: (dir: -1 | 0 | 1) => void;
  onPedal: (dir: -1 | 0 | 1) => void;
  onBoost: (active: boolean) => void;
}

export function MobileControls({
  dockCollapsed,
  isBoosting,
  onSteer,
  onPedal,
  onBoost,
}: MobileControlsProps) {
  const bottomPos = dockCollapsed ? 'bottom-12' : 'bottom-28 sm:bottom-24';

  return (
    <div
      className={`pointer-events-none fixed inset-x-4 ${bottomPos} z-20 flex items-end justify-between select-none transition-all duration-300`}
      style={{ touchAction: 'none' }}
      aria-label="Mobile touch controls"
    >
      {/* Left thumb steering pad */}
      <div className="pointer-events-auto flex items-center gap-3">
        <button
          type="button"
          aria-label="Steer Left"
          onPointerDown={(e) => {
            e.preventDefault();
            onSteer(-1);
          }}
          onPointerUp={() => onSteer(0)}
          onPointerLeave={() => onSteer(0)}
          onPointerCancel={() => onSteer(0)}
          className="flex h-16 w-16 items-center justify-center rounded-2xl border-2 border-white/75 bg-[rgba(15,23,42,0.55)] text-white shadow-lg active:scale-95 active:bg-amber-500 sm:h-18 sm:w-18 cursor-pointer touch-none"
        >
          <ChevronLeft className="h-9 w-9" aria-hidden="true" />
        </button>

        <button
          type="button"
          aria-label="Steer Right"
          onPointerDown={(e) => {
            e.preventDefault();
            onSteer(1);
          }}
          onPointerUp={() => onSteer(0)}
          onPointerLeave={() => onSteer(0)}
          onPointerCancel={() => onSteer(0)}
          className="flex h-16 w-16 items-center justify-center rounded-2xl border-2 border-white/75 bg-[rgba(15,23,42,0.55)] text-white shadow-lg active:scale-95 active:bg-amber-500 sm:h-18 sm:w-18 cursor-pointer touch-none"
        >
          <ChevronRight className="h-9 w-9" aria-hidden="true" />
        </button>
      </div>

      {/* Right thumb Nitro + Brake / Gas pedals */}
      <div className="pointer-events-auto flex flex-col items-end gap-2.5">
        <button
          type="button"
          aria-label="Hold for Turbo Nitro"
          onPointerDown={(e) => {
            e.preventDefault();
            onBoost(true);
          }}
          onPointerUp={() => onBoost(false)}
          onPointerLeave={() => onBoost(false)}
          onPointerCancel={() => onBoost(false)}
          className={`flex h-13 items-center gap-1.5 rounded-2xl border-2 px-5 text-sm font-black uppercase tracking-wide shadow-lg active:scale-95 cursor-pointer touch-none ${
            isBoosting
              ? 'border-sky-200 bg-sky-500 text-white'
              : 'border-amber-300/90 bg-[rgba(245,158,11,0.92)] text-white'
          }`}
        >
          <Zap className="h-5 w-5 fill-current" aria-hidden="true" />
          <span>Nitro</span>
        </button>

        <div className="flex items-center gap-3">
          <button
            type="button"
            aria-label="Brake"
            onPointerDown={(e) => {
              e.preventDefault();
              onPedal(-1);
            }}
            onPointerUp={() => onPedal(0)}
            onPointerLeave={() => onPedal(0)}
            onPointerCancel={() => onPedal(0)}
            className="flex h-16 w-16 flex-col items-center justify-center rounded-2xl border-2 border-rose-300/80 bg-[rgba(225,29,72,0.72)] text-white shadow-lg active:scale-95 active:bg-rose-600 sm:h-18 sm:w-18 cursor-pointer touch-none"
          >
            <ChevronDown className="h-7 w-7" aria-hidden="true" />
            <span className="text-[10px] font-bold uppercase tracking-wider leading-none">
              Brake
            </span>
          </button>

          <button
            type="button"
            aria-label="Accelerate"
            onPointerDown={(e) => {
              e.preventDefault();
              onPedal(1);
            }}
            onPointerUp={() => onPedal(0)}
            onPointerLeave={() => onPedal(0)}
            onPointerCancel={() => onPedal(0)}
            className="flex h-16 w-16 flex-col items-center justify-center rounded-2xl border-2 border-emerald-300/80 bg-[rgba(16,185,129,0.78)] text-white shadow-lg active:scale-95 active:bg-emerald-600 sm:h-18 sm:w-18 cursor-pointer touch-none"
          >
            <ChevronUp className="h-7 w-7" aria-hidden="true" />
            <span className="text-[10px] font-bold uppercase tracking-wider leading-none">
              Gas
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
