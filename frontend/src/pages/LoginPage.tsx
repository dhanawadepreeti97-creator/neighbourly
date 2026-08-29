import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Mail, Lock, Eye, EyeOff, ArrowRight, AlertCircle, MapPin, Package, Users, Recycle } from 'lucide-react';
import { Logo } from '@/components/Logo';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { useApp } from '@/context/AppContext';
import { api } from '@/services/api';
import type { AuthUser } from '@/context/AppContext';

interface LoginResponse {
  success: boolean;
  message: string;
  token: string;
  user: AuthUser;
}

const FEATURES = [
  { icon: MapPin,    text: 'Discover items shared by neighbours nearby' },
  { icon: Package,   text: 'Borrow tools, books, gear — for free or a small fee' },
  { icon: Users,     text: 'Build trust in your local community' },
  { icon: Recycle,   text: 'Reduce waste by reusing what already exists' },
];

export function LoginPage() {
  const navigate  = useNavigate();
  const location  = useLocation();
  const from      = (location.state as { from?: string })?.from ?? '/explore';
  const { loginWithToken, login, showToast } = useApp();

  const [email, setEmail]         = useState('');
  const [password, setPassword]   = useState('');
  const [showPw, setShowPw]       = useState(false);
  const [loading, setLoading]     = useState(false);
  const [apiError, setApiError]   = useState('');
  const [fieldErrors, setFieldErrors] = useState<{ email?: string; password?: string }>({});

  const validate = () => {
    const e: typeof fieldErrors = {};
    if (!email.trim()) e.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(email)) e.email = 'Enter a valid email';
    if (!password) e.password = 'Password is required';
    setFieldErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (ev: React.FormEvent) => {
    ev.preventDefault();
    setApiError('');
    if (!validate()) return;
    setLoading(true);
    try {
      const res = await api.post<LoginResponse>('/auth/login', { email: email.trim(), password });
      loginWithToken(res.token, res.user);
      showToast(`Welcome back, ${res.user.name.split(' ')[0]}!`, 'success');
      navigate(from, { replace: true });
    } catch (err: unknown) {
      setApiError(err instanceof Error ? err.message : 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleDemo = () => {
    login('Demo User');
    showToast('Logged in as Demo User', 'success');
    navigate('/explore');
  };

  return (
    <div className="flex min-h-screen">
      {/* ── Left: illustrated brand panel ── */}
      <div className="relative hidden lg:flex lg:w-[48%] flex-col overflow-hidden">
        {/* Background: hero illustration */}
        <img
          src="/hero-illustration.png"
          alt=""
          aria-hidden
          className="absolute inset-0 h-full w-full object-cover object-center"
          onError={e => { (e.currentTarget as HTMLImageElement).style.display = 'none'; }}
        />
        {/* Dark green gradient overlay for readability */}
        <div className="absolute inset-0 bg-gradient-to-br from-brand-900/90 via-brand-800/80 to-brand-700/70" />

        {/* Content */}
        <div className="relative z-10 flex flex-1 flex-col justify-between p-10">
          <Logo variant="light" size="lg" linkTo="/" />

          <div>
            <h2 className="text-3xl font-black leading-tight text-white">
              Your neighbourhood<br />is full of useful things.
            </h2>
            <p className="mt-3 text-base text-brand-100 leading-relaxed max-w-sm">
              Borrow, lend and share with the people around you — save money, reduce waste and build real community.
            </p>

            <ul className="mt-8 space-y-4">
              {FEATURES.map(({ icon: Icon, text }) => (
                <li key={text} className="flex items-start gap-3">
                  <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-xl bg-white/15">
                    <Icon size={16} className="text-brand-200" />
                  </div>
                  <p className="text-sm text-brand-100 leading-snug pt-1">{text}</p>
                </li>
              ))}
            </ul>

            <div className="mt-10 flex gap-8">
              {[['2,450+', 'Active neighbours'], ['12,800+', 'Items shared'], ['98%', 'Happy borrowers']].map(([v, l]) => (
                <div key={l}>
                  <p className="text-xl font-black text-white">{v}</p>
                  <p className="text-xs text-brand-300">{l}</p>
                </div>
              ))}
            </div>
          </div>

          <p className="text-xs text-brand-400">© {new Date().getFullYear()} Neighbourly</p>
        </div>
      </div>

      {/* ── Right: form panel ── */}
      <div className="flex flex-1 flex-col items-center justify-center overflow-y-auto bg-white px-6 py-12">
        <div className="w-full max-w-sm">
          <div className="mb-8 lg:hidden"><Logo /></div>

          <h1 className="text-2xl font-black text-stone-900">Welcome back</h1>
          <p className="mt-1 text-sm text-stone-500">
            Don't have an account?{' '}
            <Link to="/signup" className="font-semibold text-brand-700 hover:text-brand-800">
              Join Neighbourly
            </Link>
          </p>

          {apiError && (
            <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              <AlertCircle size={16} className="mt-0.5 flex-shrink-0" />
              <span>{apiError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <Input
              label="Email address"
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={e => { setEmail(e.target.value); setFieldErrors(p => ({ ...p, email: '' })); setApiError(''); }}
              error={fieldErrors.email}
              icon={<Mail size={16} />}
              autoComplete="email"
            />
            <div>
              <Input
                label="Password"
                type={showPw ? 'text' : 'password'}
                placeholder="Your password"
                value={password}
                onChange={e => { setPassword(e.target.value); setFieldErrors(p => ({ ...p, password: '' })); setApiError(''); }}
                error={fieldErrors.password}
                icon={<Lock size={16} />}
                autoComplete="current-password"
              />
              <button type="button" onClick={() => setShowPw(s => !s)}
                className="mt-1.5 flex items-center gap-1 text-xs text-stone-400 hover:text-stone-600">
                {showPw ? <EyeOff size={13} /> : <Eye size={13} />}
                {showPw ? 'Hide' : 'Show'} password
              </button>
            </div>

            <div className="flex items-center justify-between">
              <label className="flex cursor-pointer items-center gap-2 text-xs text-stone-500">
                <input type="checkbox" className="rounded border-stone-300 accent-brand-600" />
                Remember me
              </label>
              <button type="button" className="text-xs font-semibold text-brand-600 hover:text-brand-700">
                Forgot password?
              </button>
            </div>

            <Button type="submit" size="lg" fullWidth loading={loading}>
              Log in <ArrowRight size={16} />
            </Button>
          </form>

          <div className="relative my-6 flex items-center">
            <div className="flex-1 border-t border-stone-200" />
            <span className="mx-3 text-xs text-stone-400">or</span>
            <div className="flex-1 border-t border-stone-200" />
          </div>

          <button
            onClick={handleDemo}
            className="w-full rounded-xl border-2 border-stone-200 bg-white py-3 text-sm font-bold text-stone-700 transition-all hover:border-brand-300 hover:bg-brand-50 hover:text-brand-700"
          >
            Continue as demo user
          </button>
        </div>
      </div>
    </div>
  );
}
