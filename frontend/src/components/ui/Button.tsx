import { forwardRef } from 'react';
import { Link } from 'react-router-dom';
import type { ButtonHTMLAttributes, ReactNode } from 'react';

type Variant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
type Size = 'xs' | 'sm' | 'md' | 'lg';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  fullWidth?: boolean;
  to?: string;
  children?: ReactNode;
  loading?: boolean;
}

const VARIANT: Record<Variant, string> = {
  primary:   'bg-brand-700 text-white shadow-brand hover:bg-brand-800 active:bg-brand-900',
  secondary: 'bg-brand-50 text-brand-700 hover:bg-brand-100 active:bg-brand-200',
  outline:   'border-2 border-brand-700 text-brand-700 hover:bg-brand-50 active:bg-brand-100',
  ghost:     'text-stone-600 hover:bg-stone-100 active:bg-stone-200',
  danger:    'bg-red-500 text-white hover:bg-red-600 active:bg-red-700',
};

const SIZE: Record<Size, string> = {
  xs: 'rounded-lg px-3 py-1.5 text-xs gap-1.5',
  sm: 'rounded-xl px-4 py-2 text-sm gap-2',
  md: 'rounded-xl px-5 py-2.5 text-sm gap-2',
  lg: 'rounded-2xl px-6 py-3 text-base gap-2.5',
};

const BASE = 'inline-flex items-center justify-center font-semibold transition-all duration-200 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400 focus-visible:ring-offset-1 disabled:pointer-events-none disabled:opacity-50 select-none';

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ variant = 'primary', size = 'md', fullWidth, to, children, loading, className = '', ...rest }, ref) => {
    const classes = `${BASE} ${VARIANT[variant]} ${SIZE[size]} ${fullWidth ? 'w-full' : ''} ${className}`;

    if (to) {
      return (
        <Link to={to} className={classes}>
          {children}
        </Link>
      );
    }

    return (
      <button ref={ref} className={classes} disabled={loading || rest.disabled} {...rest}>
        {loading ? (
          <span className="h-4 w-4 animate-spin-slow rounded-full border-2 border-current border-t-transparent" />
        ) : null}
        {children}
      </button>
    );
  }
);
Button.displayName = 'Button';
