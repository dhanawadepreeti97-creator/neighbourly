import { SlidersHorizontal, ChevronDown } from 'lucide-react';
import { useState, useRef, useEffect } from 'react';
import type { Category } from '@/types';

export interface Filters {
  category: Category | 'All';
  distance: number;
  availability: 'All' | 'Available' | 'Borrowed';
  priceType: 'All' | 'Free' | 'Paid';
  minRating: number;
}

interface FilterBarProps {
  filters: Filters;
  onChange: (filters: Filters) => void;
}

const categories: (Category | 'All')[] = [
  'All',
  'Tools',
  'Home',
  'Electronics',
  'Books',
  'Sports',
  'Outdoor',
  'Gardening',
  'Events',
];

export function FilterBar({ filters, onChange }: FilterBarProps) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const activeCount =
    (filters.category !== 'All' ? 1 : 0) +
    (filters.availability !== 'All' ? 1 : 0) +
    (filters.priceType !== 'All' ? 1 : 0) +
    (filters.minRating > 0 ? 1 : 0) +
    (filters.distance < 2000 ? 1 : 0);

  return (
    <div className="flex flex-wrap items-center gap-3">
      <div className="flex gap-1.5 overflow-x-auto scrollbar-hide">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => onChange({ ...filters, category: cat })}
            className={`whitespace-nowrap rounded-full px-3.5 py-1.5 text-sm font-semibold transition-all ${
              filters.category === cat
                ? 'bg-brand-700 text-white'
                : 'border border-stone-200 bg-white text-stone-600 hover:border-stone-300 hover:bg-stone-50'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div ref={ref} className="relative">
        <button
          onClick={() => setOpen(!open)}
          className={`flex items-center gap-2 rounded-full px-3.5 py-1.5 text-sm font-semibold transition-all ${
            activeCount > 0
              ? 'bg-brand-50 text-brand-700 ring-1 ring-brand-200'
              : 'border border-stone-200 bg-white text-stone-600 hover:bg-stone-50'
          }`}
        >
          <SlidersHorizontal size={15} />
          Filters
          {activeCount > 0 && (
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-brand-600 text-xs text-white">
              {activeCount}
            </span>
          )}
          <ChevronDown size={14} className={`transition-transform ${open ? 'rotate-180' : ''}`} />
        </button>

        {open && (
          <div className="absolute right-0 top-full z-20 mt-2 w-72 animate-scale-in rounded-lg border border-stone-200 bg-white p-4 shadow-card-hover">
            <div className="space-y-4">
              <div>
                <label className="mb-1.5 block text-sm font-semibold text-stone-700">
                  Max distance: {filters.distance < 1000 ? `${filters.distance}m` : `${(filters.distance / 1000).toFixed(1)}km`}
                </label>
                <input
                  type="range"
                  min="100"
                  max="2000"
                  step="100"
                  value={filters.distance}
                  onChange={(e) => onChange({ ...filters, distance: Number(e.target.value) })}
                  className="w-full accent-brand-600"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-semibold text-stone-700">Availability</label>
                <div className="flex gap-2">
                  {(['All', 'Available', 'Borrowed'] as const).map((opt) => (
                    <button
                      key={opt}
                      onClick={() => onChange({ ...filters, availability: opt })}
                      className={`flex-1 rounded-lg px-3 py-2 text-xs font-semibold transition-all ${
                        filters.availability === opt
                          ? 'bg-brand-700 text-white'
                          : 'border border-stone-200 text-stone-600 hover:bg-stone-50'
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-semibold text-stone-700">Price</label>
                <div className="flex gap-2">
                  {(['All', 'Free', 'Paid'] as const).map((opt) => (
                    <button
                      key={opt}
                      onClick={() => onChange({ ...filters, priceType: opt })}
                      className={`flex-1 rounded-lg px-3 py-2 text-xs font-semibold transition-all ${
                        filters.priceType === opt
                          ? 'bg-brand-700 text-white'
                          : 'border border-stone-200 text-stone-600 hover:bg-stone-50'
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-semibold text-stone-700">
                  Min rating: {filters.minRating > 0 ? `${filters.minRating}+` : 'Any'}
                </label>
                <div className="flex gap-2">
                  {[0, 4, 4.5, 5].map((r) => (
                    <button
                      key={r}
                      onClick={() => onChange({ ...filters, minRating: r })}
                      className={`flex-1 rounded-lg px-3 py-2 text-xs font-semibold transition-all ${
                        filters.minRating === r
                          ? 'bg-brand-700 text-white'
                          : 'border border-stone-200 text-stone-600 hover:bg-stone-50'
                      }`}
                    >
                      {r === 0 ? 'Any' : `${r}+`}
                    </button>
                  ))}
                </div>
              </div>

              {activeCount > 0 && (
                <button
                  onClick={() =>
                    onChange({
                      category: 'All',
                      distance: 2000,
                      availability: 'All',
                      priceType: 'All',
                      minRating: 0,
                    })
                  }
                  className="w-full rounded-lg border border-stone-200 py-2 text-sm font-semibold text-stone-500 transition-colors hover:bg-stone-50"
                >
                  Clear all filters
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
