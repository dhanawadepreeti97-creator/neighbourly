import { useState, useEffect, useCallback } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import {
  Search, SlidersHorizontal, X, MapPin, Loader2,
  Wrench, Home as HomeIcon, Laptop, Book, Dumbbell,
  Tent, Sprout, PartyPopper,
} from 'lucide-react';
import { EmptyState } from '@/components/ui/EmptyState';
import { Button } from '@/components/ui/Button';
import { UserAvatar } from '@/components/ui/UserAvatar';
import { useApp } from '@/context/AppContext';
import { api } from '@/services/api';
import type { ApiItem, Category } from '@/types';

const CATEGORIES: { name: Category; icon: React.ComponentType<{size?:number}> }[] = [
  { name: 'Tools',       icon: Wrench },
  { name: 'Home',        icon: HomeIcon },
  { name: 'Electronics', icon: Laptop },
  { name: 'Books',       icon: Book },
  { name: 'Sports',      icon: Dumbbell },
  { name: 'Outdoor',     icon: Tent },
  { name: 'Gardening',   icon: Sprout },
  { name: 'Events',      icon: PartyPopper },
];

const STATUS_COLORS: Record<string, string> = {
  AVAILABLE:   'bg-brand-600/90 text-white',
  REQUESTED:   'bg-amber-500/90 text-white',
  BORROWED:    'bg-stone-600/80 text-white',
  UNAVAILABLE: 'bg-stone-400/80 text-white',
};

function formatDist(m: number): string {
  return m < 1000 ? `${m}m away` : `${(m/1000).toFixed(1)}km away`;
}

export function ExplorePage() {
  const [params] = useSearchParams();
  const { userLocation, currentUser } = useApp();

  const [items, setItems]     = useState<ApiItem[]>([]);
  const [total, setTotal]     = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState('');
  const [search, setSearch]   = useState(params.get('q') ?? '');
  const [category, setCategory] = useState<Category | 'All'>((params.get('category') as Category) ?? 'All');
  const [radius, setRadius]   = useState(5000);
  const [filtersOpen, setFiltersOpen] = useState(false);

  const lat = userLocation.latitude  ?? currentUser?.location?.latitude;
  const lng = userLocation.longitude ?? currentUser?.location?.longitude;
  const locationLabel = userLocation.label ?? currentUser?.location?.locality ?? currentUser?.location?.city ?? null;

  const fetchItems = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const qs = new URLSearchParams({ limit: '30', page: '1' });
      if (lat && lng) {
        qs.set('lat', String(lat));
        qs.set('lng', String(lng));
        qs.set('radius', String(radius));
      }
      if (category !== 'All') qs.set('category', category);
      if (search.trim()) qs.set('keyword', search.trim());

      const res = await api.get<{ success: boolean; items: ApiItem[]; total: number }>(
        `/items/nearby?${qs}`,
      );
      setItems(res.items);
      setTotal(res.total);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to load items');
    } finally {
      setLoading(false);
    }
  }, [lat, lng, radius, category, search]);

  useEffect(() => { fetchItems(); }, [fetchItems]);

  return (
    <div className="min-h-screen bg-white pb-24 md:pb-0">
      {/* Sticky header */}
      <div className="sticky top-16 z-30 border-b border-stone-100 bg-white pt-4 pb-3">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Search size={18} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400" />
              <input type="text" value={search}
                onChange={e => setSearch(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && fetchItems()}
                placeholder="Search tools, books, electronics..."
                className="w-full rounded-xl border border-stone-200 bg-stone-50 py-2.5 pl-10 pr-8 text-sm focus:border-brand-400 focus:bg-white focus:ring-2 focus:ring-brand-100" />
              {search && (
                <button onClick={() => setSearch('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600">
                  <X size={15} />
                </button>
              )}
            </div>
            <button onClick={() => setFiltersOpen(o => !o)}
              className={`flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold transition-colors ${
                filtersOpen ? 'border-brand-400 bg-brand-50 text-brand-700' : 'border-stone-200 bg-stone-50 text-stone-600 hover:bg-stone-100'
              }`}>
              <SlidersHorizontal size={16} /> Filters
            </button>
          </div>

          {/* Category pills */}
          <div className="mt-3 flex gap-2 overflow-x-auto scrollbar-hide pb-1">
            <button onClick={() => setCategory('All')}
              className={`flex-shrink-0 rounded-xl px-4 py-1.5 text-xs font-bold transition-colors ${
                category === 'All' ? 'bg-brand-700 text-white shadow-brand' : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
              }`}>All</button>
            {CATEGORIES.map(({ name, icon: Icon }) => (
              <button key={name} onClick={() => setCategory(name === category ? 'All' : name)}
                className={`flex flex-shrink-0 items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-bold transition-colors ${
                  category === name ? 'bg-brand-700 text-white shadow-brand' : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
                }`}>
                <Icon size={13} /> {name}
              </button>
            ))}
          </div>

          {/* Filter panel */}
          {filtersOpen && (
            <div className="mt-3 rounded-2xl border border-stone-200 bg-stone-50 p-4 animate-fade-in">
              <div className="flex flex-wrap items-center gap-6">
                <div className="min-w-[200px] flex-1">
                  <label className="text-xs font-bold text-stone-500">
                    Radius — {radius < 1000 ? `${radius}m` : `${(radius/1000).toFixed(0)}km`}
                  </label>
                  <input type="range" min={500} max={20000} step={500} value={radius}
                    onChange={e => setRadius(Number(e.target.value))}
                    className="mt-1.5 w-full accent-brand-600" />
                </div>
                <Button size="sm" onClick={fetchItems}>Apply</Button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Results */}
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        {/* Location notice */}
        {!lat && !userLocation.loading && (
          <div className="mb-6 rounded-2xl border border-brand-200 bg-brand-50 px-5 py-3 text-sm text-brand-800">
            📍 <strong>Allow location access</strong> to see items sorted by distance.
            Showing all available items for now.
          </div>
        )}
        {!lat && userLocation.loading && (
          <div className="mb-6 rounded-2xl border border-stone-200 bg-stone-50 px-5 py-3 text-sm text-stone-500 flex items-center gap-2">
            <Loader2 size={14} className="animate-spin" /> Detecting your location…
          </div>
        )}

        <div className="mb-4 flex items-center justify-between">
          <p className="text-sm text-stone-500">
            {loading ? 'Loading...' : (
              <>
                <strong className="text-stone-800">{total}</strong> item{total !== 1 ? 's' : ''} found
                {locationLabel && <> near <span className="font-semibold text-brand-700">{locationLabel}</span></>}
              </>
            )}
          </p>
          {lat && <div className="flex items-center gap-1 text-xs text-stone-400">
            <MapPin size={12} className="text-brand-500" />
            {formatDist(radius)} radius
          </div>}
        </div>

        {loading && (
          <div className="flex justify-center py-20">
            <Loader2 size={32} className="animate-spin text-brand-500" />
          </div>
        )}

        {!loading && error && (
          <EmptyState title="Could not load items" description={error}
            action={<Button onClick={fetchItems} size="sm" variant="outline">Retry</Button>} />
        )}

        {!loading && !error && items.length === 0 && (
          <EmptyState title={lat ? 'No items found nearby' : 'No items found'}
            description={lat ? 'Try increasing the radius or changing filters.' : 'Be the first to list something, or try a keyword search.'} />
        )}

        {!loading && !error && items.length > 0 && (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {items.map(item => (
              <Link key={item.id} to={`/resource/${item.id}`}
                className="group flex flex-col overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-soft transition-all duration-300 hover:-translate-y-1 hover:border-brand-200 hover:shadow-card-hover">
                {/* Image */}
                <div className="relative aspect-[4/3] overflow-hidden bg-stone-100">
                  {item.images[0]
                    ? <img src={item.images[0]} alt={item.title}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
                    : <div className="flex h-full items-center justify-center text-stone-300 text-5xl">📦</div>}
                  <span className={`absolute left-3 top-3 rounded-full px-2.5 py-1 text-xs font-semibold backdrop-blur-sm ${STATUS_COLORS[item.status] ?? 'bg-stone-500 text-white'}`}>
                    {item.status === 'AVAILABLE' ? '● Available' :
                     item.status === 'BORROWED'  ? 'Borrowed' :
                     item.status === 'REQUESTED' ? 'Requested' : item.status}
                  </span>
                </div>
                {/* Content */}
                <div className="flex flex-1 flex-col p-4">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-sm font-bold text-stone-900 leading-snug">{item.title}</h3>
                    <span className="flex-shrink-0 rounded-full bg-stone-100 px-2 py-0.5 text-[10px] font-semibold text-stone-600">
                      {item.category}
                    </span>
                  </div>
                  <p className="mt-1 line-clamp-2 text-xs text-stone-500">{item.description}</p>
                  {item.distanceMeters != null && (
                    <div className="mt-2 flex items-center gap-1 text-xs font-medium text-brand-600">
                      <MapPin size={11} /> {formatDist(item.distanceMeters)}
                    </div>
                  )}
                  <div className="mt-auto flex items-center justify-between border-t border-stone-100 pt-3">
                    {item.owner && (
                      <div className="flex items-center gap-1.5">
                        <UserAvatar src={item.owner.profilePhoto} name={item.owner.name} size="sm" verified={item.owner.verified} />
                        <p className="text-xs font-semibold text-stone-600">{item.owner.name}</p>
                      </div>
                    )}
                    <span className={`text-xs font-bold ${item.pricePerDay ? 'text-stone-800' : 'text-brand-700'}`}>
                      {item.pricePerDay ? `₹${item.pricePerDay}/day` : 'Free'}
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
