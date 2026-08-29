import { Link } from 'react-router-dom';
import { MapPin, Heart, Star } from 'lucide-react';
import type { Resource } from '@/types';
import { SmartImage } from '@/components/ui/SmartImage';
import { UserAvatar } from '@/components/ui/UserAvatar';
import { useApp } from '@/context/AppContext';
import { getUserById, formatPrice, formatDistance } from '@/services/dataService';

interface Props {
  resource: Resource;
}

const CATEGORY_COLORS: Record<string, string> = {
  Tools:       'bg-amber-50 text-amber-700',
  Home:        'bg-blue-50 text-blue-700',
  Electronics: 'bg-purple-50 text-purple-700',
  Books:       'bg-orange-50 text-orange-700',
  Sports:      'bg-green-50 text-green-700',
  Outdoor:     'bg-teal-50 text-teal-700',
  Gardening:   'bg-lime-50 text-lime-700',
  Events:      'bg-rose-50 text-rose-700',
};

export function ResourceCard({ resource }: Props) {
  const { toggleSave, isSaved, showToast } = useApp();
  const owner = getUserById(resource.ownerId);
  const saved = isSaved(resource.id);

  const handleSave = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    toggleSave(resource.id);
    showToast(saved ? 'Removed from saved' : 'Saved!', saved ? 'info' : 'success');
  };

  const available = resource.availability === 'Available';

  return (
    <Link
      to={`/resource/${resource.id}`}
      className="group flex flex-col overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-soft transition-all duration-300 hover:-translate-y-1 hover:border-brand-200 hover:shadow-card-hover"
    >
      {/* Image */}
      <div className="relative aspect-[4/3] overflow-hidden bg-stone-100">
        <SmartImage
          src={resource.images[0]}
          alt={resource.name}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />

        {/* Availability */}
        <div className="absolute left-3 top-3">
          <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold backdrop-blur-sm ${
            available ? 'bg-brand-600/90 text-white' : 'bg-stone-700/80 text-white'
          }`}>
            <span className={`h-1.5 w-1.5 rounded-full ${available ? 'bg-white' : 'bg-stone-300'}`} />
            {resource.availability}
          </span>
        </div>

        {/* Save button */}
        <button
          onClick={handleSave}
          aria-label={saved ? 'Remove from saved' : 'Save item'}
          className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 shadow-soft backdrop-blur-sm transition-transform hover:scale-110 active:scale-95"
        >
          <Heart
            size={15}
            className={saved ? 'fill-red-500 text-red-500' : 'text-stone-400'}
          />
        </button>
      </div>

      {/* Content */}
      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-start justify-between gap-2">
          <h3 className="text-sm font-bold text-stone-900 leading-snug">{resource.name}</h3>
          <span className={`flex-shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold ${CATEGORY_COLORS[resource.category] ?? 'bg-stone-100 text-stone-600'}`}>
            {resource.category}
          </span>
        </div>

        <p className="mt-1 line-clamp-2 text-xs text-stone-500 leading-relaxed">
          {resource.description}
        </p>

        <div className="mt-2 flex items-center gap-1 text-xs font-medium text-brand-600">
          <MapPin size={12} />
          <span>{formatDistance(resource.distance)}</span>
        </div>

        {/* Owner + price */}
        <div className="mt-auto pt-3 flex items-center justify-between border-t border-stone-100">
          {owner && (
            <div className="flex items-center gap-1.5">
              <UserAvatar src={owner.avatar} name={owner.name} size="sm" verified={owner.verified} />
              <div>
                <p className="text-xs font-semibold text-stone-700 leading-none">{owner.name}</p>
                <div className="mt-0.5 flex items-center gap-0.5">
                  <Star size={9} className="fill-warm-400 text-warm-400" />
                  <span className="text-[10px] text-stone-400">{owner.rating}</span>
                </div>
              </div>
            </div>
          )}
          <span className={`text-xs font-bold ${resource.pricePerDay ? 'text-stone-800' : 'text-brand-700'}`}>
            {formatPrice(resource.pricePerDay)}
          </span>
        </div>
      </div>
    </Link>
  );
}
