import { io, Socket } from 'socket.io-client';
import { TOKEN_KEY } from './api';

const SOCKET_URL = import.meta.env.VITE_API_URL?.replace('/api', '') ?? 'http://localhost:5000';

let socket: Socket | null = null;

export function connectSocket(): Socket {
  // Reuse existing connected socket — do NOT create a new one
  if (socket?.connected) return socket;

  // If socket exists but is disconnected, disconnect cleanly first
  if (socket) {
    socket.removeAllListeners();
    socket.disconnect();
    socket = null;
  }

  const token = localStorage.getItem(TOKEN_KEY);
  socket = io(SOCKET_URL, {
    auth: { token },
    transports: ['websocket', 'polling'], // polling fallback for stricter networks
    autoConnect: true,
    reconnection: true,
    reconnectionAttempts: 5,
    reconnectionDelay: 1000,
  });

  socket.on('connect',       () => console.log('[Socket] Connected:', socket?.id));
  socket.on('disconnect',    (reason) => console.log('[Socket] Disconnected:', reason));
  socket.on('connect_error', (err) => console.warn('[Socket] Connection error:', err.message));

  return socket;
}

export function disconnectSocket(): void {
  if (socket) {
    socket.removeAllListeners();
    socket.disconnect();
    socket = null;
  }
}

export function getSocket(): Socket | null {
  return socket;
}
