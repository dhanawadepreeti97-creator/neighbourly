import { Link } from 'react-router-dom';
import {
  Wrench, Home as HomeIcon, Laptop, Book, Dumbbell,
  Tent, Sprout, PartyPopper,
} from 'lucide-react';
import type { Category } from '@/types';

const ICON_MAP: Record<string, React.ComponentType<{ size?: number; className?: string }>> = {
  wrench:         Wrench,
  home:           HomeIcon,
  laptop:         Laptop,
  book:           Book,
  dumbbell:       Dumbbell,
  tent:           Tent,
  sprout:         Sprout,
  'party-popper': PartyPopper,
};

const BG_MAP: Record<Category, string> = {
  Tools:       'bg-amber-50 text-amber-600 group-hover:bg-amber-100',
  Home:        'bg-blue-50 text-blue-600 group-hover:bg-blue-100',
  Electronics: 'bg-purple-50 text-purple-600 group-hover:bg-purple-100',
  Books:       'bg-orange-50 text-orange-600 group-hover:bg-orange-100',
  Sports:      'bg-green-50 text-green-600 group-hover:bg-green-100',
  Outdoor:     'bg-teal-50 text-teal-600 group-hover:bg-teal-100',
  Gardening:   'bg-lime-50 text-lime-600 group-hover:bg-lime-100',
  Events:      'bg-rose-50 text-rose-600 group-hover:bg-rose-100',
};

interface Props {
  name: Category;
  icon: string;
  count: number;
}

export function CategoryCard({ name, icon, count }: Props) {
  const Icon = ICON_MAP[icon] ?? Wrench;
  const colors = BG_MAP[name] ?? 'bg-stone-50 text-stone-500 group-hover:bg-stone-100';

  return (
    <Link
      to={`/explore?category=${encodeURIComponent(name)}`}
      className="group flex items-center gap-3 rounded-xl border border-stone-200 bg-white p-3.5 shadow-soft transition-all duration-200 hover:-translate-y-0.5 hover:border-brand-200 hover:shadow-card-hover"
    >
      <div className={`flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl transition-colors ${colors}`}>
        <Icon size={20} />
      </div>
      <div className="min-w-0">
        <p className="truncate text-sm font-bold text-stone-800">{name}</p>
        <p className="text-xs text-stone-400">{count} items</p>
      </div>
    </Link>
  );
}
