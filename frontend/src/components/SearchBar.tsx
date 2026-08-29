import { Search, X } from 'lucide-react';
import { useRef, type FormEvent } from 'react';

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  onSubmit?: () => void;
  size?: 'sm' | 'md' | 'lg';
}

export function SearchBar({ value, onChange, placeholder, onSubmit, size = 'md' }: SearchBarProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onSubmit?.();
  };

  const sizeClasses = {
    sm: 'py-2 text-sm',
    md: 'py-2.5 text-sm',
    lg: 'py-3.5 text-base',
  };

  return (
    <form onSubmit={handleSubmit} className="relative w-full">
      <div className="relative">
        <Search
          size={size === 'lg' ? 20 : 18}
          className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400"
        />
        <input
          ref={inputRef}
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder || 'Search...'}
          className={`w-full rounded-lg border border-stone-300 bg-white pl-11 pr-10 ${sizeClasses[size]} text-stone-800 placeholder:text-stone-400 transition-all focus:border-brand-500 focus:ring-2 focus:ring-brand-100`}
        />
        {value && (
          <button
            type="button"
            onClick={() => {
              onChange('');
              inputRef.current?.focus();
            }}
            className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-stone-300 transition-colors hover:bg-stone-100 hover:text-stone-600"
          >
            <X size={16} />
          </button>
        )}
      </div>
    </form>
  );
}
