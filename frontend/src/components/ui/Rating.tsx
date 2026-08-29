import { Star } from 'lucide-react';

interface RatingProps {
  value: number;
  size?: 'sm' | 'md' | 'lg';
  showValue?: boolean;
  count?: number;
}

export function Rating({ value, size = 'sm', showValue = true, count }: RatingProps) {
  const sizes = {
    sm: 14,
    md: 18,
    lg: 22,
  };

  return (
    <div className="flex items-center gap-1">
      <div className="flex items-center">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            size={sizes[size]}
            className={
              star <= Math.round(value)
                ? 'fill-warm-400 text-warm-400'
                : 'fill-stone-200 text-stone-200'
            }
          />
        ))}
      </div>
      {showValue && (
        <span className="text-sm font-semibold text-stone-800">{value.toFixed(1)}</span>
      )}
      {count !== undefined && (
        <span className="text-sm text-stone-400">({count})</span>
      )}
    </div>
  );
}
