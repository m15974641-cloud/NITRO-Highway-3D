/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Coins, Heart, Home, RotateCcw, Warehouse } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ControlDock } from './components/ControlDock';
import { GaragePanel } from './components/GaragePanel';
import { MobileControls } from './components/MobileControls';
import { StartMenu, type PlayMode } from './components/StartMenu';
import { getCarById, type CarSpec } from './game/cars';
import { DEFAULT_CUSTOMIZATION, type CarCustomization } from './game/customization';
import type { DriverGear } from './game/driver';
import { getMapById, type MapId } from './game/maps';
import {
  OnlineClient,
  type OnlineStatus,
  type RemotePlayer,
} from './game/onlineClient';
import {
  getCarCustomization,
  loadProgress,
  saveProgress,
  type PlayerProgress,
} from './game/storage';
import {
  GAME_CONFIG,
  WORLD,
  type CameraPresetId,
  type SkyMoodId,
} from './scene/constants';
import { EndlessHighwayEngine, type AppMode } from './scene/EndlessHighwayEngine';

export default function App() {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<EndlessHighwayEngine | null>(null);
  const onlineRef = useRef<OnlineClient | null>(null);

  const [progress, setProgress] = useState<PlayerProgress>(() => loadProgress());
  const [appMode, setAppMode] = useState<AppMode>('menu');
  const [playMode, setPlayMode] = useState<PlayMode>('offline');
  const [onlineStatus, setOnlineStatus] = useState<OnlineStatus>('offline');
  const [onlineMessage, setOnlineMessage] = useState<string | undefined>(undefined);
  const [roomCode, setRoomCode] = useState<string>('');
  const [selfPlayerId, setSelfPlayerId] = useState<string>('');
  const [remotePlayers, setRemotePlayers] = useState<RemotePlayer[]>([]);
  const [previewCar, setPreviewCar] = useState<CarSpec>(() =>
    getCarById(loadProgress().selectedCarId),
  );
  const [garageInitialSection, setGarageInitialSection] = useState<'cars' | 'driver'>('cars');

  const selectedCar = getCarById(progress.selectedCarId);
  const previewCustom = getCarCustomization(progress, previewCar.id);

  const appModeRef = useRef<AppMode>(appMode);
  const playModeRef = useRef<PlayMode>(playMode);
  const selfPlayerIdRef = useRef<string>(selfPlayerId);
  const remotePlayersRef = useRef<RemotePlayer[]>(remotePlayers);
  const selectedCarIdRef = useRef<string>(progress.selectedCarId);
  const progressRef = useRef<PlayerProgress>(progress);
  const bankedRunRef = useRef<boolean>(false);

  appModeRef.current = appMode;
  playModeRef.current = playMode;
  selfPlayerIdRef.current = selfPlayerId;
  remotePlayersRef.current = remotePlayers;
  selectedCarIdRef.current = progress.selectedCarId;
  progressRef.current = progress;

  const [collapsed, setCollapsed] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth < 768 : false,
  );
  const [showMobileControls, setShowMobileControls] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return (
      window.matchMedia?.('(pointer: coarse)').matches ||
      window.innerWidth < 900
    );
  });
  const [playing, setPlaying] = useState(true);
  const [speedKmh, setSpeedKmh] = useState<number>(WORLD.defaultSpeedKmh);
  const [cameraPreset, setCameraPreset] = useState<CameraPresetId>('chase');
  const [skyMood, setSkyMood] = useState<SkyMoodId>('day');
  const [autoCycle, setAutoCycle] = useState(true);
  const [showCar, setShowCar] = useState(true);

  const [hudSpeed, setHudSpeed] = useState<number>(WORLD.defaultSpeedKmh);
  const [hudDistance, setHudDistance] = useState<number>(0);
  const [hudScore, setHudScore] = useState<number>(0);
  const [hudCoins, setHudCoins] = useState<number>(0);
  const [hudMoney, setHudMoney] = useState<number>(0);
  const [hudLives, setHudLives] = useState<number>(selectedCar.maxLives);
  const [gameOver, setGameOver] = useState<boolean>(false);
  const [phaseLabel, setPhaseLabel] = useState<string>('Blue Sky');
  const [hitFlash, setHitFlash] = useState<boolean>(false);
  const [hudBoosting, setHudBoosting] = useState<boolean>(false);
  const [contextLost, setContextLost] = useState(false);

  // Persist wallet & garage unlocks whenever progress changes
  useEffect(() => {
    saveProgress(progress);
  }, [progress]);

  // Initialize Three.js engine once in isolated mount container
  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    const initialCar = getCarById(selectedCarIdRef.current);

    const engine = new EndlessHighwayEngine(mount, {
      onHudUpdate: (snap) => {
        setHudSpeed(snap.speedKmh);
        setHudDistance(snap.distanceKm);
        setHudScore(snap.score);
        setHudCoins(snap.coins);
        setHudMoney(snap.money);
        setHudLives(snap.lives);
        setGameOver(snap.gameOver);
        setPhaseLabel(snap.phaseLabel);
        setHitFlash(snap.hitFlash);
        setHudBoosting(snap.isBoosting);

        // Stream real-time position & progress to Online multiplayer room
        if (appModeRef.current === 'racing' && playModeRef.current === 'online') {
          const cid = selectedCarIdRef.current;
          onlineRef.current?.sendUpdate({
            x: snap.carX,
            distanceKm: snap.distanceKm,
            speedKmh: snap.speedKmh,
            score: snap.score,
            coins: snap.coins,
            alive: !snap.gameOver,
            isBoosting: snap.isBoosting,
            carId: cid,
            custom: getCarCustomization(progressRef.current, cid),
            driverGear: progressRef.current.driverGear,
          });
        }

        // Credit run earnings to saved wallet exactly once per crash
        if (snap.gameOver && !bankedRunRef.current) {
          bankedRunRef.current = true;
          if (snap.money > 0 || snap.coins > 0) {
            setProgress((prev) => ({
              ...prev,
              balance: prev.balance + snap.money,
              totalCoins: prev.totalCoins + snap.coins,
            }));
          }
        }
      },
      onSpeedChange: (nextSpeed) => {
        setSpeedKmh(nextSpeed);
      },
      onContextLost: (lost) => {
        setContextLost(lost);
      },
    });
    engineRef.current = engine;
    engine.setDriverGear(progressRef.current.driverGear);
    engine.setCarSpec(
      initialCar,
      getCarCustomization(progressRef.current, initialCar.id),
    );
    engine.setMap(progressRef.current.selectedMapId);
    engine.setSteeringSensitivity(progressRef.current.steeringSensitivity);
    engine.setMode('menu');

    // Initialize WebSocket multiplayer client
    const online = new OnlineClient({
      onStatus: (status, msg) => {
        setOnlineStatus(status);
        setOnlineMessage(msg);
      },
      onRoomSync: (code, mapId, selfId, players) => {
        setRoomCode(code);
        setSelfPlayerId(selfId);
        selfPlayerIdRef.current = selfId;
        setRemotePlayers(players);
        remotePlayersRef.current = players;
        setProgress((prev) => ({ ...prev, selectedMapId: mapId }));
        engine.setMap(mapId);
        engine.syncRemotePlayers(players, selfId);

        // Enter race immediately once joined!
        const carToDrive = getCarById(selectedCarIdRef.current);
        const custom = getCarCustomization(progressRef.current, carToDrive.id);
        bankedRunRef.current = false;
        setGameOver(false);
        setHudLives(carToDrive.maxLives);
        setSpeedKmh((prev) => Math.min(Math.max(WORLD.defaultSpeedKmh, prev), carToDrive.maxSpeedKmh));
        setPlaying(true);
        setAppMode('racing');
        appModeRef.current = 'racing';
        engine.setCarSpec(carToDrive, custom);
        engine.setMode('racing');
      },
      onMapChange: (mapId) => {
        setProgress((prev) => ({ ...prev, selectedMapId: mapId }));
        engine.setMap(mapId);
      },
      onPlayerUpsert: (player) => {
        setRemotePlayers((prev) => {
          const exists = prev.some((p) => p.id === player.id);
          const next = exists
            ? prev.map((p) => (p.id === player.id ? player : p))
            : [...prev, player];
          remotePlayersRef.current = next;
          engine.syncRemotePlayers(next, selfPlayerIdRef.current);
          return next;
        });
      },
      onPlayerLeft: (id) => {
        setRemotePlayers((prev) => {
          const next = prev.filter((p) => p.id !== id);
          remotePlayersRef.current = next;
          engine.syncRemotePlayers(next, selfPlayerIdRef.current);
          return next;
        });
      },
    });
    onlineRef.current = online;

    return () => {
      online.disconnect();
      onlineRef.current = null;
      engine.dispose();
      engineRef.current = null;
    };
  }, []);

  // Keyboard shortcuts during active racing: 'H' toggle dock, 'Space' pause, 'R' restart
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        return;
      }
      if (appModeRef.current !== 'racing') return;

      if (e.code === 'KeyH') {
        setCollapsed((prev) => !prev);
      } else if (e.code === 'KeyR') {
        bankedRunRef.current = false;
        setPlaying(true);
        engineRef.current?.restartGame();
      } else if (e.code === 'Space') {
        e.preventDefault();
        setPlaying((prev) => {
          const next = !prev;
          engineRef.current?.setPlaying(next);
          return next;
        });
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const handleSelectMap = useCallback((mapId: MapId) => {
    setProgress((prev) => ({ ...prev, selectedMapId: mapId }));
    engineRef.current?.setMap(mapId);
    if (playModeRef.current === 'online') {
      onlineRef.current?.sendMap(mapId);
    }
  }, []);

  const handleSelectPlayMode = useCallback((mode: PlayMode) => {
    setPlayMode(mode);
    playModeRef.current = mode;
    if (mode === 'offline') {
      onlineRef.current?.disconnect();
      setRoomCode('');
      setRemotePlayers([]);
      engineRef.current?.clearRemotePlayers();
    }
  }, []);

  const handleChangeDriverName = useCallback((name: string) => {
    setProgress((prev) => ({ ...prev, driverName: name }));
  }, []);

  const connectOnline = useCallback((code: string, create = false) => {
    const car = getCarById(selectedCarIdRef.current);
    const custom = getCarCustomization(progressRef.current, car.id);
    setPlayMode('online');
    playModeRef.current = 'online';
    onlineRef.current?.connectAndJoin({
      roomCode: code,
      create,
      name: progressRef.current.driverName.trim() || 'Racer',
      mapId: progressRef.current.selectedMapId,
      carId: car.id,
      custom,
      driverGear: progressRef.current.driverGear,
      x: WORLD.laneOffset,
    });
  }, []);

  const handleQuickJoinOnline = useCallback(() => {
    connectOnline('OPEN', false);
  }, [connectOnline]);

  const handleCreateRoom = useCallback(() => {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let code = '';
    for (let i = 0; i < 4; i++) {
      code += chars[Math.floor(Math.random() * chars.length)];
    }
    connectOnline(code, true);
  }, [connectOnline]);

  const handleJoinRoom = useCallback(
    (code: string) => {
      connectOnline(code, false);
    },
    [connectOnline],
  );

  const handleStartRace = useCallback(() => {
    const carToDrive = getCarById(selectedCarIdRef.current);
    const custom = getCarCustomization(progressRef.current, carToDrive.id);
    bankedRunRef.current = false;
    setGameOver(false);
    setHudLives(carToDrive.maxLives);
    setSpeedKmh((prev) => Math.min(Math.max(WORLD.defaultSpeedKmh, prev), carToDrive.maxSpeedKmh));
    setPlaying(true);
    setAppMode('racing');
    appModeRef.current = 'racing';
    engineRef.current?.setCarSpec(carToDrive, custom);
    engineRef.current?.setMode('racing');
  }, []);

  const handleStartOffline = useCallback(() => {
    onlineRef.current?.disconnect();
    setPlayMode('offline');
    playModeRef.current = 'offline';
    setRoomCode('');
    setRemotePlayers([]);
    engineRef.current?.clearRemotePlayers();
    handleStartRace();
  }, [handleStartRace]);

  const handleOpenGarage = useCallback((section: 'cars' | 'driver' = 'cars') => {
    const equipped = getCarById(selectedCarIdRef.current);
    const custom = getCarCustomization(progressRef.current, equipped.id);
    setGarageInitialSection(section);
    setPreviewCar(equipped);
    setGameOver(false);
    setAppMode('garage');
    appModeRef.current = 'garage';
    engineRef.current?.setDriverGear(progressRef.current.driverGear);
    engineRef.current?.setCarSpec(equipped, custom);
    engineRef.current?.setGarageFocus(section === 'driver' ? 'driver' : 'car');
    engineRef.current?.setMode('garage');
  }, []);

  const handleOpenMenu = useCallback(() => {
    const equipped = getCarById(selectedCarIdRef.current);
    const custom = getCarCustomization(progressRef.current, equipped.id);
    if (playModeRef.current === 'online') {
      onlineRef.current?.disconnect();
      setRoomCode('');
      setRemotePlayers([]);
      engineRef.current?.clearRemotePlayers();
    }
    setGameOver(false);
    setAppMode('menu');
    appModeRef.current = 'menu';
    engineRef.current?.setCarSpec(equipped, custom);
    engineRef.current?.setMode('menu');
  }, []);

  const handlePreviewCar = useCallback((car: CarSpec) => {
    const custom = getCarCustomization(progressRef.current, car.id);
    setPreviewCar(car);
    engineRef.current?.setCarSpec(car, custom);
  }, []);

  const handleUpdateCustom = useCallback(
    (carId: string, patch: Partial<CarCustomization>, previewNitro = false) => {
      const current = progressRef.current.carCustomizations[carId] ?? DEFAULT_CUSTOMIZATION;
      const nextCustom: CarCustomization = { ...current, ...patch };
      setProgress((prev) => ({
        ...prev,
        carCustomizations: {
          ...prev.carCustomizations,
          [carId]: nextCustom,
        },
      }));
      engineRef.current?.setCarCustomization(nextCustom, previewNitro);
    },
    [],
  );

  const handleUpdateDriverGear = useCallback((patch: Partial<DriverGear>) => {
    const nextGear: DriverGear = { ...progressRef.current.driverGear, ...patch };
    setProgress((prev) => ({
      ...prev,
      driverGear: nextGear,
    }));
    engineRef.current?.setDriverGear(nextGear);
  }, []);

  const handleGarageFocusChange = useCallback((focus: 'car' | 'driver') => {
    engineRef.current?.setGarageFocus(focus);
  }, []);

  const handleEquipCar = useCallback((car: CarSpec) => {
    const custom = getCarCustomization(progressRef.current, car.id);
    selectedCarIdRef.current = car.id;
    setPreviewCar(car);
    setHudLives(car.maxLives);
    setSpeedKmh((prev) => Math.min(prev, car.maxSpeedKmh));
    setProgress((prev) => ({
      ...prev,
      selectedCarId: car.id,
    }));
    engineRef.current?.setCarSpec(car, custom);
  }, []);

  const handleBuyCar = useCallback((car: CarSpec) => {
    const custom = getCarCustomization(progressRef.current, car.id);
    setProgress((prev) => {
      if (prev.ownedCarIds.includes(car.id) || prev.balance < car.price) {
        return prev;
      }
      const coinCost = Math.ceil(car.price / GAME_CONFIG.coinValue);
      selectedCarIdRef.current = car.id;
      return {
        ...prev,
        balance: prev.balance - car.price,
        totalCoins: Math.max(0, prev.totalCoins - coinCost),
        ownedCarIds: [...prev.ownedCarIds, car.id],
        selectedCarId: car.id,
      };
    });
    setPreviewCar(car);
    setHudLives(car.maxLives);
    setSpeedKmh((prev) => Math.min(prev, car.maxSpeedKmh));
    engineRef.current?.setCarSpec(car, custom);
  }, []);

  const handleChangeSensitivity = useCallback((value: number) => {
    const clamped = Math.min(2.0, Math.max(0.5, Number(value.toFixed(1))));
    setProgress((prev) => ({
      ...prev,
      steeringSensitivity: clamped,
    }));
    engineRef.current?.setSteeringSensitivity(clamped);
  }, []);

  const handleBoostActive = useCallback((active: boolean) => {
    engineRef.current?.setBoostActive(active);
  }, []);

  const handleTogglePlaying = useCallback(() => {
    setPlaying((prev) => {
      const next = !prev;
      engineRef.current?.setPlaying(next);
      return next;
    });
  }, []);

  const handleChangeSpeed = useCallback((value: number) => {
    setSpeedKmh(value);
    engineRef.current?.setSpeedKmh(value);
    if (value > 0) {
      setPlaying(true);
      engineRef.current?.setPlaying(true);
    }
  }, []);

  const handleSelectCamera = useCallback((preset: CameraPresetId) => {
    setCameraPreset(preset);
    engineRef.current?.setCameraPreset(preset);
  }, []);

  const handleSelectMood = useCallback((mood: SkyMoodId) => {
    setAutoCycle(false);
    setSkyMood(mood);
    engineRef.current?.setSkyMood(mood);
  }, []);

  const handleToggleAutoCycle = useCallback(() => {
    setAutoCycle((prev) => {
      const next = !prev;
      engineRef.current?.setAutoDayCycle(next);
      return next;
    });
  }, []);

  const handleToggleCar = useCallback(() => {
    setShowCar((prev) => {
      const next = !prev;
      engineRef.current?.setShowCar(next);
      return next;
    });
  }, []);

  const handleReset = useCallback(() => {
    bankedRunRef.current = false;
    setPlaying(true);
    engineRef.current?.resetView();
  }, []);

  const handleRestart = useCallback(() => {
    bankedRunRef.current = false;
    setGameOver(false);
    setPlaying(true);
    engineRef.current?.restartGame();
  }, []);

  const handleTouchSteer = useCallback((dir: -1 | 0 | 1) => {
    engineRef.current?.setTouchSteer(dir);
  }, []);

  const handleTouchPedal = useCallback((dir: -1 | 0 | 1) => {
    engineRef.current?.setTouchPedal(dir);
  }, []);

  const coinEarnings = hudCoins * GAME_CONFIG.coinValue;
  const dodgeEarnings = hudScore * GAME_CONFIG.dodgeBonus;

  return (
    <main
      className={`relative h-screen w-screen overflow-hidden select-none ${
        hitFlash && appMode === 'racing' ? 'animate-crash-vibrate' : ''
      }`}
    >
      {/* Isolated Three.js WebGL Viewport */}
      <div
        ref={mountRef}
        className="absolute inset-0 h-full w-full"
        aria-label="3D cartoon endless highway viewport"
      />

      {/* Brief non-blocking red edge flash on collision */}
      <div
        aria-hidden="true"
        className={`pointer-events-none fixed inset-0 z-10 border-[10px] border-rose-500/75 transition-opacity duration-150 ${
          hitFlash && appMode === 'racing' ? 'opacity-100' : 'opacity-0'
        }`}
      />

      {/* Main Start Menu overlay */}
      {appMode === 'menu' && (
        <StartMenu
          balance={progress.balance}
          totalCoins={progress.totalCoins}
          ownedCount={progress.ownedCarIds.length}
          selectedCar={selectedCar}
          selectedMapId={progress.selectedMapId}
          onSelectMap={handleSelectMap}
          playMode={playMode}
          onSelectPlayMode={handleSelectPlayMode}
          driverName={progress.driverName}
          onChangeDriverName={handleChangeDriverName}
          onlineStatus={onlineStatus}
          onlineMessage={onlineMessage}
          onStartOffline={handleStartOffline}
          onQuickJoinOnline={handleQuickJoinOnline}
          onCreateRoom={handleCreateRoom}
          onJoinRoom={handleJoinRoom}
          onOpenGarage={handleOpenGarage}
        />
      )}

      {/* Garage Car Showroom, Customization & Driver Gear Studio overlay */}
      {appMode === 'garage' && (
        <GaragePanel
          initialSection={garageInitialSection}
          balance={progress.balance}
          totalCoins={progress.totalCoins}
          ownedCarIds={progress.ownedCarIds}
          selectedCarId={progress.selectedCarId}
          previewCar={previewCar}
          previewCustom={previewCustom}
          driverGear={progress.driverGear}
          steeringSensitivity={progress.steeringSensitivity}
          onChangeSensitivity={handleChangeSensitivity}
          onPreviewCar={handlePreviewCar}
          onUpdateCustom={handleUpdateCustom}
          onUpdateDriverGear={handleUpdateDriverGear}
          onFocusChange={handleGarageFocusChange}
          onBuyCar={handleBuyCar}
          onEquipCar={handleEquipCar}
          onBack={handleOpenMenu}
          onStartRace={handleStartRace}
        />
      )}

      {/* Active Racing HUD & Controls */}
      {appMode === 'racing' && (
        <>
          {/* Minimal top-left title overlay (zero backdrop-blur, zero pills) */}
          <header className="pointer-events-none fixed top-5 left-5 z-10 flex flex-col gap-0.5 rounded-2xl border border-white/60 bg-[rgba(255,255,255,0.88)] px-4 py-2.5 shadow-[0_8px_24px_rgba(15,23,42,0.14)]">
            <h1 className="font-display text-lg font-black uppercase italic leading-tight tracking-tight text-slate-900">
              Nitro <span className="text-amber-600">Highway</span> 3D
            </h1>
            <p className="text-[11px] font-medium text-slate-600">
              <span>{cameraPreset === 'orbit' ? 'Drag to orbit' : getMapById(progress.selectedMapId).name}</span>
              <span className="mx-1.5" aria-hidden="true">·</span>
              <span>{playMode === 'online' ? `Online · ${roomCode}` : 'Offline'}</span>
              <span className="mx-1.5" aria-hidden="true">·</span>
              <span>{phaseLabel}</span>
            </p>
          </header>

          {/* Real Online Multiplayer Live Leaderboard */}
          {playMode === 'online' && (
            <aside
              aria-label="Live multiplayer room"
              className="pointer-events-none fixed top-24 left-5 z-10 flex w-56 flex-col gap-1.5 rounded-2xl border border-white/60 bg-[rgba(15,23,42,0.82)] px-3.5 py-2.5 text-white shadow-lg"
            >
              <div className="flex items-center justify-between border-b border-white/15 pb-1">
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-emerald-300">
                  Room {roomCode || 'OPEN'}
                </span>
                <span className="font-mono text-[10px] font-bold text-white/80">
                  {remotePlayers.length} online
                </span>
              </div>
              {remotePlayers.length <= 1 ? (
                <p className="text-[11px] font-medium text-white/75">
                  Waiting for players · share code <span className="font-mono font-bold text-amber-300">{roomCode}</span>
                </p>
              ) : (
                [...remotePlayers]
                  .sort((a, b) => b.distanceKm - a.distanceKm)
                  .slice(0, 5)
                  .map((p, idx) => (
                    <div
                      key={p.id}
                      className="flex items-center justify-between text-[11px] font-semibold"
                    >
                      <span className={`truncate ${p.id === selfPlayerId ? 'text-amber-300 font-extrabold' : 'text-white'}`}>
                        {idx + 1}. {p.name}{p.id === selfPlayerId ? ' (You)' : ''}
                      </span>
                      <span className="font-mono tabular-nums text-white/85">
                        {p.alive ? `${p.distanceKm.toFixed(2)} km` : 'Out'}
                      </span>
                    </div>
                  ))
              )}
            </aside>
          )}

          {/* Minimal top-right tabular speedometer, distance, coins, money & lives */}
          <aside
            aria-label="Driving stats"
            className="pointer-events-none fixed top-5 right-5 z-10 flex flex-wrap items-center justify-end gap-3.5 rounded-2xl border border-white/60 bg-[rgba(255,255,255,0.88)] px-4 py-2.5 shadow-[0_8px_24px_rgba(15,23,42,0.14)]"
          >
            <div className="flex flex-col items-end">
              <span
                className={`font-mono text-2xl font-bold leading-none tabular-nums transition-colors ${
                  hudBoosting ? 'text-sky-600' : 'text-slate-900'
                }`}
              >
                {hudSpeed}
              </span>
              <span
                className={`mt-1 text-[10px] font-semibold tracking-wider ${
                  hudBoosting ? 'text-sky-600' : 'text-slate-500'
                }`}
              >
                {hudBoosting ? 'TURBO' : 'KM/H'}
              </span>
            </div>
            <div className="h-7 w-px bg-slate-200" aria-hidden="true" />
            <div className="flex flex-col items-end">
              <span className="font-mono text-lg font-bold leading-none tabular-nums text-slate-800">
                {hudDistance.toFixed(2)}
              </span>
              <span className="mt-1 text-[10px] font-semibold tracking-wider text-slate-500">
                KM
              </span>
            </div>
            {showCar && (
              <>
                <div className="h-7 w-px bg-slate-200" aria-hidden="true" />
                <div className="flex flex-col items-end">
                  <span className="flex items-center gap-1 font-mono text-lg font-bold leading-none tabular-nums text-amber-600">
                    <Coins className="h-4 w-4 text-amber-500" aria-hidden="true" />
                    {hudCoins}
                  </span>
                  <span className="mt-1 text-[10px] font-semibold tracking-wider text-slate-500">
                    COINS
                  </span>
                </div>
                <div className="h-7 w-px bg-slate-200" aria-hidden="true" />
                <div className="flex flex-col items-end">
                  <span className="font-mono text-lg font-bold leading-none tabular-nums text-emerald-700">
                    ₹{hudMoney}
                  </span>
                  <span className="mt-1 text-[10px] font-semibold tracking-wider text-slate-500">
                    EARNED
                  </span>
                </div>
                <div className="h-7 w-px bg-slate-200" aria-hidden="true" />
                <div className="flex items-center gap-1" aria-label={`${hudLives} lives remaining`}>
                  {Array.from({ length: selectedCar.maxLives }).map((_, idx) => (
                    <Heart
                      key={idx}
                      className={`h-4 w-4 ${
                        idx < hudLives
                          ? 'fill-rose-500 text-rose-500'
                          : 'fill-slate-200 text-slate-300'
                      }`}
                      aria-hidden="true"
                    />
                  ))}
                </div>
              </>
            )}
          </aside>

          {/* Clean Crash / Earnings Screen */}
          {gameOver && (
            <div className="fixed inset-0 z-30 flex items-center justify-center bg-slate-900/40 p-6">
              <div className="flex w-full max-w-sm flex-col items-center rounded-2xl border border-white/80 bg-[rgba(255,255,255,0.97)] p-6 text-center shadow-2xl">
                <h2 className="font-display text-2xl font-extrabold text-slate-900">
                  Crashed!
                </h2>

                <div className="mt-4 w-full rounded-xl border border-amber-200/70 bg-amber-50 px-4 py-3.5">
                  <p className="text-xs font-semibold text-amber-800">
                    Total Earned
                  </p>
                  <p className="mt-0.5 font-mono text-4xl font-bold tabular-nums text-emerald-700">
                    ₹{hudMoney}
                  </p>
                  <p className="mt-1 text-[11px] font-semibold text-slate-600">
                    Wallet balance: <span className="font-mono text-emerald-700">₹{progress.balance.toLocaleString()}</span>
                  </p>
                </div>

                <div className="mt-4 flex w-full flex-col gap-2 text-sm text-slate-700">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                    <span>Coins collected ({hudCoins} × ₹{GAME_CONFIG.coinValue})</span>
                    <span className="font-mono font-bold tabular-nums text-amber-700">
                      ₹{coinEarnings}
                    </span>
                  </div>
                  <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                    <span>Cars dodged ({hudScore} × ₹{GAME_CONFIG.dodgeBonus})</span>
                    <span className="font-mono font-bold tabular-nums text-emerald-700">
                      ₹{dodgeEarnings}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Distance driven</span>
                    <span className="font-mono font-semibold tabular-nums text-slate-900">
                      {hudDistance.toFixed(2)} km
                    </span>
                  </div>
                </div>

                <div className="mt-5 flex w-full flex-col gap-2">
                  <button
                    type="button"
                    onClick={handleRestart}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-amber-500 px-5 py-2.5 text-sm font-bold text-white shadow-sm transition-colors hover:bg-amber-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-600 cursor-pointer"
                  >
                    <RotateCcw className="h-4 w-4" aria-hidden="true" />
                    <span>Play Again</span>
                  </button>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => handleOpenGarage('cars')}
                      className="flex items-center justify-center gap-1.5 rounded-xl border border-sky-200 bg-sky-50 px-4 py-2 text-sm font-bold text-sky-800 transition-colors hover:bg-sky-100 cursor-pointer"
                    >
                      <Warehouse className="h-4 w-4" aria-hidden="true" />
                      <span>Garage</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleOpenMenu}
                      className="flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-bold text-slate-700 transition-colors hover:bg-slate-50 cursor-pointer"
                    >
                      <Home className="h-4 w-4" aria-hidden="true" />
                      <span>Menu</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Thumb-friendly Mobile Touch Controls (auto-shown on touch/mobile or toggled via Touch button) */}
          {showMobileControls && !gameOver && showCar && (
            <MobileControls
              dockCollapsed={collapsed}
              isBoosting={hudBoosting}
              onSteer={handleTouchSteer}
              onPedal={handleTouchPedal}
              onBoost={handleBoostActive}
            />
          )}

          {/* Unified Collapsible Bottom Control Dock */}
          <ControlDock
            collapsed={collapsed}
            onToggleCollapse={() => setCollapsed((prev) => !prev)}
            playing={playing}
            onTogglePlaying={handleTogglePlaying}
            speedKmh={speedKmh}
            maxSpeedKmh={selectedCar.maxSpeedKmh}
            onChangeSpeed={handleChangeSpeed}
            steeringSensitivity={progress.steeringSensitivity}
            onChangeSensitivity={handleChangeSensitivity}
            isBoosting={hudBoosting}
            onBoostActive={handleBoostActive}
            cameraPreset={cameraPreset}
            onSelectCamera={handleSelectCamera}
            skyMood={skyMood}
            onSelectMood={handleSelectMood}
            autoCycle={autoCycle}
            onToggleAutoCycle={handleToggleAutoCycle}
            showCar={showCar}
            onToggleCar={handleToggleCar}
            showMobileControls={showMobileControls}
            onToggleMobileControls={() => setShowMobileControls((prev) => !prev)}
            onReset={handleReset}
            onOpenGarage={() => handleOpenGarage('cars')}
            onOpenMenu={handleOpenMenu}
            onTouchSteer={handleTouchSteer}
          />
        </>
      )}

      {/* WebGL Context Lost graceful fallback */}
      {contextLost && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-sky-200/95 p-6">
          <div className="max-w-sm rounded-2xl border border-white bg-white p-6 text-center shadow-xl">
            <h2 className="font-display text-lg font-bold text-slate-900">
              Graphics context paused
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              Your browser temporarily paused WebGL rendering. Reloading the page restores the highway scene.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-4 rounded-xl bg-amber-500 px-5 py-2 text-sm font-semibold text-white hover:bg-amber-600 cursor-pointer"
            >
              Reload scene
            </button>
          </div>
        </div>
      )}
    </main>
  );
}
