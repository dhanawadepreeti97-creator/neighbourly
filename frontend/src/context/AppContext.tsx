import {
  createContext, useContext, useState,
  useCallback, useEffect, useRef, type ReactNode,
} from 'react';
import type { AppNotification, BorrowRequest } from '@/types';
import { initialNotifications, initialRequests } from '@/data/mockData';
import { api, TOKEN_KEY } from '@/services/api';
import { connectSocket, disconnectSocket } from '@/services/socket';
import type { ApiNotification } from '@/types';

// ── Exported types ────────────────────────────────────────────────────────────

export interface Toast {
  id: string; message: string; type: 'success' | 'error' | 'info';
}

export interface AuthUser {
  id: string; name: string; email: string; phone: string;
  role: string; profilePhoto: string; neighborhood: string;
  location: {
    latitude: number | null; longitude: number | null;
    city: string; locality: string; lastUpdated: string | null;
  };
  rating: number; itemsShared: number; successfulExchanges: number;
  verified: boolean; createdAt: string;
}

export interface UserLocation {
  latitude: number | null; longitude: number | null;
  city: string; locality: string;
  label: string | null;          // best display name
  loading: boolean; error: string | null;
}

interface MeResponse   { success: boolean; user: AuthUser; }
interface AuthResponse { success: boolean; token: string; user: AuthUser; }

interface AppState {
  isAuthenticated: boolean;
  currentUser: AuthUser | null;
  authLoading: boolean;
  loginWithToken: (token: string, user: AuthUser) => void;
  logout: () => void;
  refreshUser: () => Promise<void>;
  userLocation: UserLocation;
  toasts: Toast[];
  showToast: (message: string, type?: Toast['type']) => void;
  dismissToast: (id: string) => void;
  savedItems: string[];
  toggleSave: (id: string) => void;
  isSaved: (id: string) => boolean;
  notifications: AppNotification[];
  unreadCount: number;
  markNotificationRead: (id: string) => void;
  markAllRead: () => void;
  addNotification: (n: Omit<AppNotification, 'id' | 'read' | 'createdAt'>) => void;
  requests: BorrowRequest[];
  addRequest: (r: Omit<BorrowRequest, 'id' | 'createdAt'>) => void;
  updateRequestStatus: (id: string, status: BorrowRequest['status']) => void;
}

// ── Context ───────────────────────────────────────────────────────────────────
const AppContext = createContext<AppState | undefined>(undefined);

// ── GPS helper (called only after login) ─────────────────────────────────────
async function resolveLocation(): Promise<Omit<UserLocation, 'loading' | 'error'>> {
  return new Promise(resolve => {
    if (!navigator.geolocation) {
      resolve({ latitude: null, longitude: null, city: '', locality: '', label: null });
      return;
    }
    navigator.geolocation.getCurrentPosition(
      async pos => {
        const { latitude, longitude } = pos.coords;
        try {
          const r = await fetch(
            `https://nominatim.openstreetmap.org/reverse?lat=${latitude}&lon=${longitude}&format=json&zoom=14`,
            { headers: { 'Accept-Language': 'en' } },
          );
          const d = await r.json();
          const a = d.address ?? {};
          const locality = a.suburb ?? a.neighbourhood ?? a.village ?? a.town ?? '';
          const city     = a.city   ?? a.town ?? a.village ?? a.county ?? '';
          resolve({ latitude, longitude, city, locality, label: locality || city || null });
        } catch {
          resolve({ latitude, longitude, city: '', locality: '', label: null });
        }
      },
      () => resolve({ latitude: null, longitude: null, city: '', locality: '', label: null }),
      { timeout: 8000, maximumAge: 5 * 60 * 1000 },
    );
  });
}

// ── Provider ──────────────────────────────────────────────────────────────────
export function AppProvider({ children }: { children: ReactNode }) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [currentUser, setCurrentUser]         = useState<AuthUser | null>(null);
  const [authLoading, setAuthLoading]         = useState(true);
  const [userLocation, setUserLocation]       = useState<UserLocation>({
    latitude: null, longitude: null, city: '', locality: '',
    label: null, loading: false, error: null,
  });
  const [toasts, setToasts]               = useState<Toast[]>([]);
  const [savedItems, setSavedItems]       = useState<string[]>(() => {
    try { return JSON.parse(localStorage.getItem('neighbourly_saved') ?? '[]'); } catch { return []; }
  });
  const [notifications, setNotifications] = useState<AppNotification[]>(initialNotifications);
  const [requests, setRequests]           = useState<BorrowRequest[]>(initialRequests);

  const locationFetched = useRef(false);

  // ── Restore session on mount ──────────────────────────────────────────────
  useEffect(() => {
    const token = localStorage.getItem(TOKEN_KEY);
    if (!token) { setAuthLoading(false); return; }

    api.get<MeResponse>('/auth/me')
      .then(res => {
        if (res.success && res.user) {
          setCurrentUser(res.user);
          setIsAuthenticated(true);
          requestGPS(res.user);   // GPS only after confirmed auth
        } else {
          localStorage.removeItem(TOKEN_KEY);
        }
      })
      .catch(() => localStorage.removeItem(TOKEN_KEY))
      .finally(() => setAuthLoading(false));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ── GPS — called only after confirmed login ───────────────────────────────
  async function requestGPS(user: AuthUser) {
    if (locationFetched.current) return;
    locationFetched.current = true;

    // If the user already has saved coords in their profile, use those immediately
    if (user.location?.latitude && user.location?.longitude) {
      setUserLocation({
        latitude:  user.location.latitude,
        longitude: user.location.longitude,
        city:      user.location.city    ?? '',
        locality:  user.location.locality ?? '',
        label:     user.location.locality || user.location.city || user.neighborhood || null,
        loading:   true,   // still try GPS for a fresher fix
        error:     null,
      });
    } else {
      setUserLocation(p => ({ ...p, loading: true, error: null }));
    }

    const loc = await resolveLocation();

    if (loc.latitude != null) {
      // GPS succeeded — update with fresh coords
      setUserLocation({ ...loc, loading: false, error: null });
      api.patch('/auth/location', {
        latitude:  loc.latitude,
        longitude: loc.longitude,
        city:      loc.city,
        locality:  loc.locality,
      }).catch(() => {/* non-critical */});

      if (!user.neighborhood && (loc.locality || loc.city)) {
        setCurrentUser(u => u ? { ...u, neighborhood: loc.locality || loc.city } : u);
      }
    } else {
      // GPS unavailable — fall back to profile coords already set above
      if (user.location?.latitude) {
        setUserLocation(p => ({
          ...p,
          loading: false,
          error: 'GPS unavailable — using saved location',
        }));
      } else {
        setUserLocation(p => ({ ...p, loading: false, error: loc.latitude === null ? 'Location unavailable' : null }));
      }
    }
  }

  // ── Auth actions ──────────────────────────────────────────────────────────
  const loginWithToken = useCallback((token: string, user: AuthUser) => {
    localStorage.setItem(TOKEN_KEY, token);
    setCurrentUser(user);
    setIsAuthenticated(true);
    requestGPS(user);
    // Connect socket and listen for real-time notifications
    const socket = connectSocket();
    socket.on('notification', (n: ApiNotification) => {
      setNotifications(prev => [{
        id: n._id, type: 'request',
        title: n.title, body: n.body,
        read: false, createdAt: n.createdAt,
      } as AppNotification, ...prev]);
    });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    disconnectSocket();
    setIsAuthenticated(false);
    setCurrentUser(null);
    locationFetched.current = false;
    setUserLocation({
      latitude: null, longitude: null, city: '', locality: '',
      label: null, loading: false, error: null,
    });
  }, []);

  const refreshUser = useCallback(async () => {
    try {
      const res = await api.get<MeResponse>('/auth/me');
      if (res.success) setCurrentUser(res.user);
    } catch { /* token expired */ }
  }, []);

  // ── Toasts ────────────────────────────────────────────────────────────────
  const showToast = useCallback((message: string, type: Toast['type'] = 'success') => {
    const id = Math.random().toString(36).slice(7);
    setToasts(p => [...p, { id, message, type }]);
    setTimeout(() => setToasts(p => p.filter(t => t.id !== id)), 3500);
  }, []);

  const dismissToast = useCallback((id: string) =>
    setToasts(p => p.filter(t => t.id !== id)), []);

  // ── Saved items ───────────────────────────────────────────────────────────
  const toggleSave = useCallback((id: string) => {
    setSavedItems(p => {
      const next = p.includes(id) ? p.filter(x => x !== id) : [...p, id];
      localStorage.setItem('neighbourly_saved', JSON.stringify(next));
      return next;
    });
  }, []);

  const isSaved = useCallback(
    (id: string) => savedItems.includes(id), [savedItems]);

  // ── Notifications ─────────────────────────────────────────────────────────
  const markNotificationRead = useCallback((id: string) =>
    setNotifications(p => p.map(n => n.id === id ? { ...n, read: true } : n)), []);

  const markAllRead = useCallback(() =>
    setNotifications(p => p.map(n => ({ ...n, read: true }))), []);

  const addNotification = useCallback(
    (n: Omit<AppNotification, 'id' | 'read' | 'createdAt'>) =>
      setNotifications(p => [
        { ...n, id: Math.random().toString(36).slice(7), read: false, createdAt: new Date().toISOString() },
        ...p,
      ]), []);

  // ── Requests ──────────────────────────────────────────────────────────────
  const addRequest = useCallback((r: Omit<BorrowRequest, 'id' | 'createdAt'>) =>
    setRequests(p => [
      { ...r, id: Math.random().toString(36).slice(7), createdAt: new Date().toISOString() },
      ...p,
    ]), []);

  const updateRequestStatus = useCallback(
    (id: string, status: BorrowRequest['status']) =>
      setRequests(p => p.map(r => r.id === id ? { ...r, status } : r)), []);

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <AppContext.Provider value={{
      isAuthenticated, currentUser, authLoading,
      loginWithToken, logout, refreshUser,
      userLocation,
      toasts, showToast, dismissToast,
      savedItems, toggleSave, isSaved,
      notifications, unreadCount, markNotificationRead, markAllRead, addNotification,
      requests, addRequest, updateRequestStatus,
    }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be inside AppProvider');
  return ctx;
}
