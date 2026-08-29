import 'dotenv/config';
import http from 'http';
import express from 'express';
import cors from 'cors';
import { Server as SocketServer } from 'socket.io';
import jwt from 'jsonwebtoken';

import { connectDB } from './config/db';
import { configureCloudinary } from './config/cloudinary';

import healthRoutes       from './routes/healthRoutes';
import authRoutes         from './routes/authRoutes';
import uploadRoutes       from './routes/uploadRoutes';
import itemRoutes         from './routes/itemRoutes';
import requestRoutes      from './routes/requestRoutes';
import chatRoutes         from './routes/chatRoutes';
import notificationRoutes from './routes/notificationRoutes';
import reviewRoutes       from './routes/reviewRoutes';
import aiRoutes           from './routes/aiRoutes';

import { notFound }     from './middleware/notFound';
import { errorHandler } from './middleware/errorHandler';

const app        = express();
const httpServer = http.createServer(app);
const PORT       = Number(process.env.PORT) || 5000;

// ── Allowed origins: support multiple comma-separated values via FRONTEND_URLS ──
const rawOrigins = process.env.FRONTEND_URLS ?? process.env.FRONTEND_URL ?? 'http://localhost:5173';
const ALLOWED_ORIGINS: string[] = rawOrigins
  .split(',')
  .map(o => o.trim())
  .filter(Boolean);

console.log('[CORS] Allowed origins:', ALLOWED_ORIGINS);

const corsOptions: cors.CorsOptions = {
  origin: (origin, callback) => {
    // Allow requests with no origin (e.g. curl, Postman, mobile apps)
    if (!origin) return callback(null, true);
    if (ALLOWED_ORIGINS.includes(origin)) return callback(null, true);
    callback(new Error(`CORS: origin '${origin}' not allowed`));
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  optionsSuccessStatus: 200, // some browsers send 204 on preflight; 200 is safer
};

// ── Socket.IO ─────────────────────────────────────────────────────────────────
const io = new SocketServer(httpServer, {
  cors: {
    origin: ALLOWED_ORIGINS,
    credentials: true,
  },
});

io.use((socket, next) => {
  const token = socket.handshake.auth?.token as string | undefined;
  if (!token) return next(new Error('Authentication required'));
  const secret = process.env.JWT_SECRET;
  if (!secret) return next(new Error('Server config error'));
  try {
    const decoded = jwt.verify(token, secret) as { id: string };
    socket.data.userId = decoded.id;
    next();
  } catch {
    next(new Error('Invalid token'));
  }
});

io.on('connection', (socket) => {
  const userId = socket.data.userId as string;
  socket.join(userId);
  console.log(`[Socket] User ${userId} connected`);
  socket.on('disconnect', () => {
    console.log(`[Socket] User ${userId} disconnected`);
  });
});

// ── Attach io to every request so controllers can emit events ─────────────────
app.use((_req, _res, next) => {
  (_req as unknown as { io: SocketServer }).io = io;
  next();
});

// ── Global middleware ─────────────────────────────────────────────────────────
// Apply CORS before all routes — this also handles OPTIONS preflight automatically
app.use(cors(corsOptions));
// Explicitly handle preflight for all routes
app.options('*', cors(corsOptions));

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// ── Routes ────────────────────────────────────────────────────────────────────
app.use('/api/health',        healthRoutes);
app.use('/api/auth',          authRoutes);
app.use('/api/upload',        uploadRoutes);
app.use('/api/items',         itemRoutes);
app.use('/api/requests',      requestRoutes);
app.use('/api/chat',          chatRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/reviews',       reviewRoutes);
app.use('/api/ai',            aiRoutes);

// ── 404 + error ───────────────────────────────────────────────────────────────
app.use(notFound);
app.use(errorHandler);

// ── Bootstrap ─────────────────────────────────────────────────────────────────
async function start(): Promise<void> {
  configureCloudinary();
  await connectDB();
  httpServer.listen(PORT, () => {
    console.log(`[Server] Neighbourly API  → http://localhost:${PORT}`);
    console.log(`[Server] Socket.IO active → ws://localhost:${PORT}`);
    console.log(`[Server] CORS origins     → ${ALLOWED_ORIGINS.join(', ')}`);
  });
}

start().catch(err => {
  console.error('[Server] Fatal startup error:', err);
  process.exit(1);
});

export { io };
export default app;
