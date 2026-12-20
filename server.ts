import express from 'express';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import { WebSocketServer, WebSocket } from 'ws';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProd = process.env.NODE_ENV === 'production';

interface PlayerCustom {
  wheelId: string;
  nitroId: string;
  wrapId: string;
}

interface DriverGearPayload {
  suitId: string;
  helmetId: string;
  glovesId: string;
  shoesId: string;
}

interface RemotePlayerState {
  id: string;
  name: string;
  carId: string;
  custom: PlayerCustom;
  driverGear: DriverGearPayload;
  x: number;
  distanceKm: number;
  speedKmh: number;
  score: number;
  coins: number;
  alive: boolean;
  isBoosting: boolean;
  updatedAt: number;
}

interface RoomState {
  code: string;
  mapId: string;
  clients: Map<WebSocket, RemotePlayerState>;
}

const rooms = new Map<string, RoomState>();

function sanitizeCode(raw: unknown): string {
  const cleaned = String(raw ?? 'OPEN')
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '')
    .slice(0, 6);
  return cleaned || 'OPEN';
}

function sanitizeName(raw: unknown): string {
  const cleaned = String(raw ?? 'Racer')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 16);
  return cleaned || 'Racer';
}

function sanitizeMap(raw: unknown): string {
  const allowed = ['meadow', 'desert', 'snow', 'neon'];
  const s = String(raw ?? 'meadow');
  return allowed.includes(s) ? s : 'meadow';
}

function makeRoom(code: string, mapId: string): RoomState {
  let room = rooms.get(code);
  if (!room) {
    room = {
      code,
      mapId,
      clients: new Map(),
    };
    rooms.set(code, room);
  }
  return room;
}

function broadcast(room: RoomState, payload: unknown, except?: WebSocket) {
  const msg = JSON.stringify(payload);
  for (const [ws] of room.clients) {
    if (ws === except) continue;
    if (ws.readyState === WebSocket.OPEN) {
      ws.send(msg);
    }
  }
}

async function startServer() {
  const app = express();
  app.use(express.json());

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, rooms: rooms.size });
  });

  const server = http.createServer(app);
  const wss = new WebSocketServer({ server, path: '/ws' });

  wss.on('connection', (ws) => {
    let joinedRoom: RoomState | null = null;
    let playerId = `p_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;

    const leaveCurrentRoom = () => {
      if (!joinedRoom) return;
      const room = joinedRoom;
      joinedRoom = null;
      const existing = room.clients.get(ws);
      room.clients.delete(ws);
      if (existing) {
        broadcast(room, { type: 'player:left', id: existing.id });
      }
      if (room.clients.size === 0 && room.code !== 'OPEN') {
        rooms.delete(room.code);
      }
    };

    ws.on('message', (rawBuf) => {
      let data: Record<string, unknown>;
      try {
        data = JSON.parse(String(rawBuf));
      } catch {
        return;
      }

      const type = String(data.type ?? '');

      if (type === 'room:join') {
        leaveCurrentRoom();
        const code = sanitizeCode(data.roomCode);
        const requestedMap = sanitizeMap(data.mapId);
        const isCreating = Boolean(data.create);
        const room = makeRoom(code, requestedMap);
        if (isCreating || room.clients.size === 0) {
          room.mapId = requestedMap;
        }

        const customRaw = (data.custom ?? {}) as Partial<PlayerCustom>;
        const gearRaw = (data.driverGear ?? {}) as Partial<DriverGearPayload>;
        const player: RemotePlayerState = {
          id: playerId,
          name: sanitizeName(data.name),
          carId: String(data.carId ?? 'red-rally').slice(0, 32),
          custom: {
            wheelId: String(customRaw.wheelId ?? 'classic').slice(0, 20),
            nitroId: String(customRaw.nitroId ?? 'blue').slice(0, 20),
            wrapId: String(customRaw.wrapId ?? 'factory').slice(0, 28),
          },
          driverGear: {
            suitId: String(gearRaw.suitId ?? 'apex-red').slice(0, 24),
            helmetId: String(gearRaw.helmetId ?? 'classic-white').slice(0, 24),
            glovesId: String(gearRaw.glovesId ?? 'fire-red').slice(0, 24),
            shoesId: String(gearRaw.shoesId ?? 'turbo-red').slice(0, 24),
          },
          x: Number.isFinite(Number(data.x)) ? Number(data.x) : 2.5,
          distanceKm: 0,
          speedKmh: 0,
          score: 0,
          coins: 0,
          alive: true,
          isBoosting: false,
          updatedAt: Date.now(),
        };

        room.clients.set(ws, player);
        joinedRoom = room;

        ws.send(
          JSON.stringify({
            type: 'room:joined',
            selfId: playerId,
            roomCode: room.code,
            mapId: room.mapId,
            players: Array.from(room.clients.values()),
          }),
        );
        broadcast(room, { type: 'player:joined', player }, ws);
        return;
      }

      if (type === 'room:set_map' && joinedRoom) {
        joinedRoom.mapId = sanitizeMap(data.mapId);
        broadcast(joinedRoom, { type: 'room:map', mapId: joinedRoom.mapId });
        return;
      }

      if (type === 'player:update' && joinedRoom) {
        const player = joinedRoom.clients.get(ws);
        if (!player) return;

        if (typeof data.x === 'number' && Number.isFinite(data.x)) {
          player.x = Math.max(-10, Math.min(10, data.x));
        }
        if (typeof data.distanceKm === 'number' && Number.isFinite(data.distanceKm)) {
          player.distanceKm = Math.max(0, data.distanceKm);
        }
        if (typeof data.speedKmh === 'number' && Number.isFinite(data.speedKmh)) {
          player.speedKmh = Math.max(0, Math.min(600, Math.round(data.speedKmh)));
        }
        if (typeof data.score === 'number' && Number.isFinite(data.score)) {
          player.score = Math.max(0, Math.floor(data.score));
        }
        if (typeof data.coins === 'number' && Number.isFinite(data.coins)) {
          player.coins = Math.max(0, Math.floor(data.coins));
        }
        if (typeof data.alive === 'boolean') {
          player.alive = data.alive;
        }
        if (typeof data.isBoosting === 'boolean') {
          player.isBoosting = data.isBoosting;
        }
        if (typeof data.carId === 'string') {
          player.carId = data.carId.slice(0, 32);
        }
        if (data.custom && typeof data.custom === 'object') {
          const c = data.custom as Partial<PlayerCustom>;
          player.custom = {
            wheelId: String(c.wheelId ?? player.custom.wheelId).slice(0, 20),
            nitroId: String(c.nitroId ?? player.custom.nitroId).slice(0, 20),
            wrapId: String(c.wrapId ?? player.custom.wrapId).slice(0, 28),
          };
        }
        if (data.driverGear && typeof data.driverGear === 'object') {
          const g = data.driverGear as Partial<DriverGearPayload>;
          player.driverGear = {
            suitId: String(g.suitId ?? player.driverGear.suitId).slice(0, 24),
            helmetId: String(g.helmetId ?? player.driverGear.helmetId).slice(0, 24),
            glovesId: String(g.glovesId ?? player.driverGear.glovesId).slice(0, 24),
            shoesId: String(g.shoesId ?? player.driverGear.shoesId).slice(0, 24),
          };
        }
        player.updatedAt = Date.now();

        broadcast(joinedRoom, { type: 'player:updated', player }, ws);
        return;
      }

      if (type === 'room:leave') {
        leaveCurrentRoom();
      }
    });

    ws.on('close', leaveCurrentRoom);
    ws.on('error', leaveCurrentRoom);
  });

  if (isProd) {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  server.listen(PORT, '0.0.0.0', () => {
    console.log(`Nitro Highway 3D server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
