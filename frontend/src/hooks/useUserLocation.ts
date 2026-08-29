import { useState, useEffect } from 'react';

export interface UserLocation {
  city: string | null;       // "Pune", "Mumbai", etc.
  suburb: string | null;     // neighbourhood/suburb level
  loading: boolean;
  error: string | null;
  /** Best available display label — suburb > city > null */
  label: string | null;
}

const FALLBACK: UserLocation = {
  city: null, suburb: null, loading: false, error: null, label: null,
};

/**
 * Requests browser GPS permission and reverse-geocodes to a human-readable
 * neighbourhood/city using the Nominatim OpenStreetMap API (no key needed).
 *
 * Falls back gracefully if:
 * - The user denies permission
 * - The device has no GPS
 * - The network request fails
 */
export function useUserLocation(): UserLocation {
  const [state, setState] = useState<UserLocation>({
    city: null, suburb: null, loading: true, error: null, label: null,
  });

  useEffect(() => {
    if (!navigator.geolocation) {
      setState({ ...FALLBACK, error: 'Geolocation not supported' });
      return;
    }

    let cancelled = false;

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        if (cancelled) return;
        const { latitude, longitude } = pos.coords;
        try {
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?lat=${latitude}&lon=${longitude}&format=json&zoom=14&addressdetails=1`,
            { headers: { 'Accept-Language': 'en' } },
          );
          if (!res.ok) throw new Error('Reverse geocode failed');
          const data = await res.json();
          const addr = data.address ?? {};

          // Pick the most local useful name available
          const suburb =
            addr.suburb ??
            addr.neighbourhood ??
            addr.village ??
            addr.town ??
            null;

          const city =
            addr.city ??
            addr.town ??
            addr.village ??
            addr.county ??
            null;

          const label = suburb ?? city ?? null;

          if (!cancelled) {
            setState({ city, suburb, label, loading: false, error: null });
          }
        } catch {
          if (!cancelled) {
            setState({ ...FALLBACK, error: 'Could not resolve location' });
          }
        }
      },
      (err) => {
        if (!cancelled) {
          setState({
            ...FALLBACK,
            error: err.code === 1 ? 'Location permission denied' : 'Location unavailable',
          });
        }
      },
      { timeout: 8000, maximumAge: 5 * 60 * 1000 }, // cache for 5 min
    );

    return () => { cancelled = true; };
  }, []);

  return state;
}
