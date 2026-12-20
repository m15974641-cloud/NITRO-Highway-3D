import type { CarCustomization } from './customization';
import type { DriverGear } from './driver';
import type { MapId } from './maps';

export interface RemotePlayer {
  id: string;
  name: string;
  carId: string;
  custom: CarCustomization;
  driverGear?: DriverGear;
  x: number;
  distanceKm: number;
  speedKmh: number;
  score: number;
  coins: number;
  alive: boolean;
  isBoosting: boolean;
  updatedAt: number;
}

export type OnlineStatus = 'offline' | 'connecting' | 'connected' | 'error';

export interface OnlineCallbacks {
  onStatus: (status: OnlineStatus, message?: string) => void;
  onRoomSync: (roomCode: string, mapId: MapId, selfId: string, players: RemotePlayer[]) => void;
  onMapChange: (mapId: MapId) => void;
  onPlayerUpsert: (player: RemotePlayer) => void;
  onPlayerLeft: (id: string) => void;
}

export class OnlineClient {
  private ws: WebSocket | null = null;
  private callbacks: OnlineCallbacks;
  private selfId = '';
  private roomCode = '';
  private lastJoinPayload: Record<string, unknown> | null = null;
  private reconnectTimer: number | null = null;
  private intentionallyClosed = false;

  constructor(callbacks: OnlineCallbacks) {
    this.callbacks = callbacks;
  }

  private getWsUrl(): string {
    const proto = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    return `${proto}//${window.location.host}/ws`;
  }

  public connectAndJoin(opts: {
    roomCode: string;
    create?: boolean;
    name: string;
    mapId: MapId;
    carId: string;
    custom: CarCustomization;
    driverGear: DriverGear;
    x: number;
  }) {
    this.intentionallyClosed = false;
    this.clearReconnect();
    this.closeSocket();

    this.lastJoinPayload = {
      type: 'room:join',
      roomCode: opts.roomCode,
      create: Boolean(opts.create),
      name: opts.name,
      mapId: opts.mapId,
      carId: opts.carId,
      custom: opts.custom,
      driverGear: opts.driverGear,
      x: opts.x,
    };
    this.callbacks.onStatus('connecting');

    try {
      const ws = new WebSocket(this.getWsUrl());
      this.ws = ws;

      ws.onopen = () => {
        if (this.lastJoinPayload) {
          ws.send(JSON.stringify(this.lastJoinPayload));
        }
      };

      ws.onmessage = (event) => {
        let data: Record<string, unknown>;
        try {
          data = JSON.parse(String(event.data));
        } catch {
          return;
        }
        const type = String(data.type ?? '');

        if (type === 'room:joined' || type === 'room:state') {
          this.selfId = String(data.selfId ?? this.selfId);
          this.roomCode = String(data.roomCode ?? '');
          const mapId = String(data.mapId ?? 'meadow') as MapId;
          const players = Array.isArray(data.players) ? (data.players as RemotePlayer[]) : [];
          this.callbacks.onStatus('connected');
          this.callbacks.onRoomSync(this.roomCode, mapId, this.selfId, players);
        } else if (type === 'room:map') {
          this.callbacks.onMapChange(String(data.mapId ?? 'meadow') as MapId);
        } else if (type === 'player:joined' || type === 'player:updated') {
          if (data.player && typeof data.player === 'object') {
            this.callbacks.onPlayerUpsert(data.player as RemotePlayer);
          }
        } else if (type === 'player:left') {
          this.callbacks.onPlayerLeft(String(data.id ?? ''));
        }
      };

      ws.onclose = () => {
        if (this.intentionallyClosed) return;
        this.callbacks.onStatus('error', 'Connection lost — retrying...');
        this.scheduleReconnect();
      };

      ws.onerror = () => {
        if (this.intentionallyClosed) return;
        this.callbacks.onStatus('error', 'Online server unavailable');
      };
    } catch {
      this.callbacks.onStatus('error', 'Could not open online connection');
    }
  }

  public sendUpdate(state: {
    x: number;
    distanceKm: number;
    speedKmh: number;
    score: number;
    coins: number;
    alive: boolean;
    isBoosting: boolean;
    carId: string;
    custom: CarCustomization;
    driverGear: DriverGear;
  }) {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify({ type: 'player:update', ...state }));
    }
  }

  public sendMap(mapId: MapId) {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify({ type: 'room:set_map', mapId }));
    }
  }

  public disconnect() {
    this.intentionallyClosed = true;
    this.clearReconnect();
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      try {
        this.ws.send(JSON.stringify({ type: 'room:leave' }));
      } catch {
        // ignore
      }
    }
    this.closeSocket();
    this.callbacks.onStatus('offline');
  }

  private scheduleReconnect() {
    this.clearReconnect();
    this.reconnectTimer = window.setTimeout(() => {
      if (!this.intentionallyClosed && this.lastJoinPayload) {
        const ws = new WebSocket(this.getWsUrl());
        this.ws = ws;
        ws.onopen = () => {
          if (this.lastJoinPayload) {
            ws.send(JSON.stringify({ ...this.lastJoinPayload, create: false }));
          }
        };
        ws.onmessage = (e) => {
          try {
            const data = JSON.parse(String(e.data)) as Record<string, unknown>;
            if (data.type === 'room:joined' || data.type === 'room:state') {
              this.selfId = String(data.selfId ?? this.selfId);
              this.roomCode = String(data.roomCode ?? '');
              this.callbacks.onStatus('connected');
              this.callbacks.onRoomSync(
                this.roomCode,
                String(data.mapId ?? 'meadow') as MapId,
                this.selfId,
                Array.isArray(data.players) ? (data.players as RemotePlayer[]) : [],
              );
            } else if (data.type === 'room:map') {
              this.callbacks.onMapChange(String(data.mapId ?? 'meadow') as MapId);
            } else if (data.type === 'player:joined' || data.type === 'player:updated') {
              if (data.player) this.callbacks.onPlayerUpsert(data.player as RemotePlayer);
            } else if (data.type === 'player:left') {
              this.callbacks.onPlayerLeft(String(data.id ?? ''));
            }
          } catch {
            // ignore
          }
        };
        ws.onclose = () => {
          if (!this.intentionallyClosed) this.scheduleReconnect();
        };
      }
    }, 2500);
  }

  private clearReconnect() {
    if (this.reconnectTimer !== null) {
      window.clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
  }

  private closeSocket() {
    if (this.ws) {
      this.ws.onopen = null;
      this.ws.onmessage = null;
      this.ws.onclose = null;
      this.ws.onerror = null;
      try {
        this.ws.close();
      } catch {
        // ignore
      }
      this.ws = null;
    }
  }
}
