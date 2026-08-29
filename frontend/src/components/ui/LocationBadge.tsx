import { MapPin } from 'lucide-react';
import { formatDistance } from '@/services/dataService';

interface LocationBadgeProps {
  distance: number;
  showIcon?: boolean;
}

export function LocationBadge({ distance, showIcon = true }: LocationBadgeProps) {
  return (
    <span className="inline-flex items-center gap-1 text-sm font-medium text-brand-600">
      {showIcon && <MapPin size={14} />}
      {formatDistance(distance)}
    </span>
  );
}
