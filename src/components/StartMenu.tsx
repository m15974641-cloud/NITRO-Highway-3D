import { useState } from 'react';
import {
  ArrowLeft,
  CarFront,
  Coins,
  Globe,
  MapPin,
  Play,
  Shirt,
  Users,
  Warehouse,
  WifiOff,
} from 'lucide-react';
import { CAR_CATALOG, SUPER_CAR_COUNT, type CarSpec } from '../game/cars';
import { MAP_CATALOG, type MapId } from '../game/maps';
import type { OnlineStatus } from '../game/onlineClient';

export type PlayMode = 'offline' | 'online';

interface StartMenuProps {
  balance: number;
  totalCoins: number;
  ownedCount: number;
  selectedCar: CarSpec;
  selectedMapId: MapId;
  onSelectMap: (mapId: MapId) => void;
  playMode: PlayMode;
  onSelectPlayMode: (mode: PlayMode) => void;
  driverName: string;
  onChangeDriverName: (name: string) => void;
  onlineStatus: OnlineStatus;
  onlineMessage?: string;
  onStartOffline: () => void;
  onQuickJoinOnline: () => void;
  onCreateRoom: () => void;
  onJoinRoom: (code: string) => void;
  onOpenGarage: (section?: 'cars' | 'driver') => void;
}

export function StartMenu({
  balance,
  totalCoins,
  ownedCount,
  selectedCar,
  selectedMapId,
  onSelectMap,
  playMode,
  onSelectPlayMode,
  driverName,
  onChangeDriverName,
  onlineStatus,
  onlineMessage,
  onStartOffline,
  onQuickJoinOnline,
  onCreateRoom,
  onJoinRoom,
  onOpenGarage,
}: StartMenuProps) {
  const [step, setStep] = useState<'home' | 'maps'>('home');
  const [joinCode, setJoinCode] = useState('');

  return (
    <div className="pointer-events-none fixed inset-0 z-20 flex flex-col items-center justify-between px-4 py-5 sm:px-6 sm:py-7">
      {/* Top bar: wallet strip (+ Back button when choosing maps) */}
      <div className="flex w-full max-w-[780px] items-center justify-center relative">
        {step === 'maps' && (
          <button
            type="button"
            onClick={() => setStep('home')}
            className="pointer-events-auto absolute left-0 flex items-center gap-1.5 rounded-xl border border-white/70 bg-[rgba(255,255,255,0.92)] px-3.5 py-2 text-xs sm:text-sm font-bold text-slate-800 shadow-[0_6px_18px_rgba(15,23,42,0.14)] hover:bg-white cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Back</span>
          </button>
        )}

        <div className="pointer-events-auto flex items-center gap-3 sm:gap-4 rounded-2xl border border-white/70 bg-[rgba(255,255,255,0.92)] px-4 sm:px-5 py-2 shadow-[0_8px_24px_rgba(15,23,42,0.14)]">
          <span className="font-mono text-sm sm:text-base font-bold tabular-nums text-emerald-700">
            ₹{balance.toLocaleString('en-IN')}
          </span>
          <span className="h-4 w-px bg-slate-200" aria-hidden="true" />
          <span className="flex items-center gap-1.5 font-mono text-xs sm:text-sm font-bold tabular-nums text-amber-600">
            <Coins className="h-4 w-4 text-amber-500" aria-hidden="true" />
            {totalCoins}
          </span>
          <span className="h-4 w-px bg-slate-200" aria-hidden="true" />
          <span className="flex items-center gap-1.5 text-xs font-semibold text-slate-600">
            <CarFront className="h-4 w-4 text-slate-500" aria-hidden="true" />
            {ownedCount}/{CAR_CATALOG.length} cars
          </span>
        </div>
      </div>

      {/* Bold Game Title Emblem in upper open sky */}
      {step === 'home' ? (
        <div className="flex flex-col items-center text-center -mt-4 sm:-mt-8">
          <span className="rounded-lg border border-amber-300/80 bg-[rgba(15,23,42,0.82)] px-3.5 py-1 text-[10px] sm:text-[11px] font-extrabold uppercase tracking-[0.26em] text-amber-300 shadow-lg">
            Supercar Edition
          </span>
          <h1 className="mt-1.5 font-display text-4xl font-black uppercase italic leading-[0.95] tracking-tight text-white drop-shadow-[0_6px_18px_rgba(15,23,42,0.55)] sm:text-6xl md:text-7xl">
            Nitro <span className="text-amber-300">Highway</span> 3D
          </h1>
          <p className="mt-2.5 rounded-xl bg-[rgba(15,23,42,0.58)] px-4 py-1 text-[11px] font-bold tracking-wide text-white shadow-sm sm:text-xs">
            <span>{SUPER_CAR_COUNT} Supercars</span>
            <span className="mx-2 text-amber-300" aria-hidden="true">·</span>
            <span>Lamborghini · Ferrari · Bugatti</span>
            <span className="mx-2 text-amber-300" aria-hidden="true">·</span>
            <span>Custom Drivers</span>
          </p>
        </div>
      ) : (
        <div className="flex flex-col items-center text-center -mt-2">
          <span className="rounded-lg border border-amber-300/80 bg-[rgba(15,23,42,0.82)] px-3.5 py-1 text-[10px] font-extrabold uppercase tracking-[0.24em] text-amber-300 shadow-lg">
            Select Map &amp; Mode
          </span>
          <h2 className="mt-1.5 font-display text-3xl sm:text-5xl font-black uppercase italic tracking-tight text-white drop-shadow-[0_6px_18px_rgba(15,23,42,0.55)]">
            Choose Your <span className="text-amber-300">Highway</span>
          </h2>
        </div>
      )}

      {/* Bottom Action Area */}
      {step === 'home' ? (
        <div className="pointer-events-auto flex flex-col items-center gap-3">
          <div className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-3">
            <button
              type="button"
              onClick={() => setStep('maps')}
              className="flex h-13 sm:h-14 items-center gap-2.5 rounded-2xl bg-amber-500 px-9 sm:px-10 text-base sm:text-lg font-extrabold text-white shadow-[0_10px_28px_rgba(245,158,11,0.5)] transition-transform duration-150 hover:scale-[1.03] hover:bg-amber-600 active:scale-[0.98] cursor-pointer"
            >
              <Play className="h-5 w-5 fill-current" aria-hidden="true" />
              <span>Start</span>
            </button>

            <button
              type="button"
              onClick={() => onOpenGarage('cars')}
              className="flex h-13 sm:h-14 items-center gap-2 rounded-2xl border border-white/80 bg-[rgba(255,255,255,0.95)] px-6 text-sm sm:text-base font-bold text-slate-900 shadow-[0_10px_24px_rgba(15,23,42,0.2)] transition-transform duration-150 hover:scale-[1.03] hover:bg-white active:scale-[0.98] cursor-pointer"
            >
              <Warehouse className="h-5 w-5 text-sky-600" aria-hidden="true" />
              <span>Garage ({CAR_CATALOG.length})</span>
            </button>

            <button
              type="button"
              onClick={() => onOpenGarage('driver')}
              className="flex h-13 sm:h-14 items-center gap-2 rounded-2xl border border-white/80 bg-[rgba(255,255,255,0.95)] px-5 text-sm sm:text-base font-bold text-slate-900 shadow-[0_10px_24px_rgba(15,23,42,0.2)] transition-transform duration-150 hover:scale-[1.03] hover:bg-white active:scale-[0.98] cursor-pointer"
            >
              <Shirt className="h-5 w-5 text-rose-500" aria-hidden="true" />
              <span>Driver</span>
            </button>
          </div>

          <p className="text-[11px] sm:text-xs font-medium text-white drop-shadow-[0_1px_6px_rgba(15,23,42,0.65)]">
            {selectedCar.name} · {selectedCar.maxSpeedKmh} km/h · Custom Suit, Helmet, Gloves &amp; Shoes
          </p>
        </div>
      ) : (
        <div className="pointer-events-auto flex w-full max-w-[700px] flex-col items-center gap-2.5">
          {/* 4 Highway Map Picker (only visible after clicking Start!) */}
          <div className="flex w-full items-center justify-center gap-2 overflow-x-auto pb-0.5">
            {MAP_CATALOG.map((m) => {
              const active = selectedMapId === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => onSelectMap(m.id)}
                  className={`flex min-w-[138px] shrink-0 items-center gap-2.5 rounded-xl border px-3 py-2.5 text-left transition-all cursor-pointer ${
                    active
                      ? 'border-amber-400 bg-[rgba(255,255,255,0.98)] shadow-lg scale-[1.02]'
                      : 'border-white/60 bg-[rgba(255,255,255,0.85)] hover:bg-white'
                  }`}
                >
                  <span
                    className="h-8 w-8 shrink-0 rounded-lg border border-black/15"
                    style={{ background: m.swatch }}
                    aria-hidden="true"
                  />
                  <div className="min-w-0">
                    <span className="flex items-center gap-1 text-xs font-extrabold text-slate-900 truncate">
                      {active && <MapPin className="h-3 w-3 text-amber-600 shrink-0" aria-hidden="true" />}
                      <span className="truncate">{m.name}</span>
                    </span>
                    <span className="block text-[10px] font-medium text-slate-500 truncate">
                      {m.tagline}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Offline / Online Mode Switch */}
          <div className="flex items-center gap-1 rounded-xl border border-white/70 bg-[rgba(255,255,255,0.92)] p-1 shadow-md">
            <button
              type="button"
              onClick={() => onSelectPlayMode('offline')}
              className={`flex items-center gap-1.5 rounded-lg px-4 py-1.5 text-xs font-extrabold transition-colors cursor-pointer ${
                playMode === 'offline'
                  ? 'bg-slate-900 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <WifiOff className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Offline</span>
            </button>
            <button
              type="button"
              onClick={() => onSelectPlayMode('online')}
              className={`flex items-center gap-1.5 rounded-lg px-4 py-1.5 text-xs font-extrabold transition-colors cursor-pointer ${
                playMode === 'online'
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Globe className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Online Multiplayer</span>
            </button>
          </div>

          {playMode === 'offline' ? (
            <div className="flex flex-wrap items-center justify-center gap-2.5">
              <button
                type="button"
                onClick={onStartOffline}
                className="flex h-12 sm:h-13 items-center gap-2.5 rounded-2xl bg-amber-500 px-8 text-sm sm:text-base font-extrabold text-white shadow-[0_10px_26px_rgba(245,158,11,0.45)] transition-transform duration-150 hover:scale-[1.03] hover:bg-amber-600 active:scale-[0.98] cursor-pointer"
              >
                <Play className="h-5 w-5 fill-current" aria-hidden="true" />
                <span>Start Race</span>
              </button>

              <button
                type="button"
                onClick={() => onOpenGarage('cars')}
                className="flex h-12 sm:h-13 items-center gap-2 rounded-2xl border border-white/80 bg-[rgba(255,255,255,0.95)] px-6 text-sm sm:text-base font-bold text-slate-900 shadow-[0_10px_24px_rgba(15,23,42,0.2)] transition-transform duration-150 hover:scale-[1.03] hover:bg-white active:scale-[0.98] cursor-pointer"
              >
                <Warehouse className="h-5 w-5 text-sky-600" aria-hidden="true" />
                <span>Garage</span>
              </button>
            </div>
          ) : (
            <div className="flex w-full max-w-[540px] flex-col gap-2 rounded-2xl border border-white/80 bg-[rgba(255,255,255,0.95)] p-3.5 shadow-xl">
              <div className="flex flex-wrap items-center gap-2">
                <input
                  type="text"
                  maxLength={16}
                  value={driverName}
                  onChange={(e) => onChangeDriverName(e.target.value)}
                  placeholder="Your driver name"
                  className="h-9 flex-1 min-w-[140px] rounded-xl border border-slate-300 bg-white px-3 text-xs font-bold text-slate-900 outline-none focus:border-emerald-500"
                />
                <button
                  type="button"
                  onClick={onQuickJoinOnline}
                  disabled={onlineStatus === 'connecting'}
                  className="flex h-9 items-center gap-1.5 rounded-xl bg-emerald-600 px-4 text-xs font-extrabold text-white hover:bg-emerald-700 disabled:opacity-60 cursor-pointer whitespace-nowrap"
                >
                  <Users className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Quick Join</span>
                </button>
                <button
                  type="button"
                  onClick={onCreateRoom}
                  disabled={onlineStatus === 'connecting'}
                  className="flex h-9 items-center gap-1.5 rounded-xl bg-amber-500 px-4 text-xs font-extrabold text-white hover:bg-amber-600 disabled:opacity-60 cursor-pointer whitespace-nowrap"
                >
                  <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                  <span>Create Room</span>
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <input
                  type="text"
                  maxLength={6}
                  value={joinCode}
                  onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                  placeholder="Room code (e.g. AB7K)"
                  className="h-9 flex-1 min-w-[140px] rounded-xl border border-slate-300 bg-white px-3 font-mono text-xs font-bold uppercase tracking-wider text-slate-900 outline-none focus:border-sky-500"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (joinCode.trim()) onJoinRoom(joinCode.trim());
                  }}
                  disabled={!joinCode.trim() || onlineStatus === 'connecting'}
                  className="h-9 rounded-xl bg-slate-900 px-4 text-xs font-extrabold text-white hover:bg-slate-800 disabled:opacity-45 cursor-pointer whitespace-nowrap"
                >
                  Join Room
                </button>
                <button
                  type="button"
                  onClick={() => onOpenGarage('driver')}
                  className="flex h-9 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 text-xs font-bold text-slate-800 hover:bg-slate-50 cursor-pointer whitespace-nowrap"
                >
                  <Shirt className="h-3.5 w-3.5 text-rose-500" aria-hidden="true" />
                  <span>Driver</span>
                </button>
              </div>

              {onlineStatus === 'connecting' && (
                <p className="text-[11px] font-semibold text-amber-700 text-center">
                  Connecting to multiplayer server...
                </p>
              )}
              {onlineStatus === 'error' && (
                <p className="text-[11px] font-semibold text-rose-600 text-center">
                  {onlineMessage ?? 'Unable to connect — try Offline mode or retry.'}
                </p>
              )}
            </div>
          )}

          <p className="text-[11px] font-medium text-white drop-shadow-[0_1px_6px_rgba(15,23,42,0.6)]">
            {selectedCar.name} · {selectedCar.maxSpeedKmh} km/h · W/A/S/D or Touch Controls
          </p>
        </div>
      )}
    </div>
  );
}
