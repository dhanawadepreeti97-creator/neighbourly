import { Link } from 'react-router-dom';

interface LogoProps {
  variant?: 'light' | 'dark';
  size?: 'sm' | 'md' | 'lg';
  linkTo?: string;
}

export function Logo({ variant = 'dark', size = 'md', linkTo = '/' }: LogoProps) {
  const textColor = variant === 'light' ? 'text-white' : 'text-stone-900';
  const sizeMap = {
    sm: { img: 'h-7 w-7', text: 'text-base' },
    md: { img: 'h-8 w-8', text: 'text-lg' },
    lg: { img: 'h-10 w-10', text: 'text-xl' },
  };
  const s = sizeMap[size];

  return (
    <Link to={linkTo} className="flex items-center gap-2 transition-opacity hover:opacity-85">
      <img src="/logo.png" alt="Neighbourly logo" className={`${s.img} flex-shrink-0 object-contain`} />
      <span className={`${s.text} ${textColor} font-extrabold tracking-tight`}>
        Neighbourly
      </span>
    </Link>
  );
}
