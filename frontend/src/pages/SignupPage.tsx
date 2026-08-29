import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, User, MapPin, Eye, EyeOff, ArrowRight, Check, AlertCircle } from 'lucide-react';
import { Logo } from '@/components/Logo';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { useApp } from '@/context/AppContext';
import { api } from '@/services/api';
import type { AuthUser } from '@/context/AppContext';

interface RegisterResponse {
  success: boolean; message: string; token: string; user: AuthUser;
}
interface SignupForm {
  givenName: string; familyName: string; email: string;
  password: string; confirmPassword: string; location: string; terms: boolean;
}
const DEFAULT: SignupForm = {
  givenName: '', familyName: '', email: '',
  password: '', confirmPassword: '', location: '', terms: false,
};
const BENEFITS = [
  'Borrow useful items for free',
  'Earn trust in your community',
  'Reduce waste — share instead of discard',
  'Meet people in your neighbourhood',
];

export function SignupPage() {
  const navigate = useNavigate();
  const { loginWithToken, showToast } = useApp();
  const [form, setForm]       = useState<SignupForm>(DEFAULT);
  const [showPw, setShowPw]   = useState(false);
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState('');
  const [errors, setErrors]   = useState<Partial<Record<keyof SignupForm, string>>>({});

  const set = (k: keyof SignupForm, v: string | boolean) => {
    setForm(f => ({ ...f, [k]: v }));
    setErrors(e => ({ ...e, [k]: '' }));
    setApiError('');
  };

  const validate = () => {
    const e: typeof errors = {};
    if (!form.givenName.trim())  e.givenName  = 'First name is required';
    if (!form.familyName.trim()) e.familyName = 'Last name is required';
    if (!form.email.trim())      e.email      = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(form.email)) e.email = 'Enter a valid email';
    if (form.password.length < 6) e.password = 'Password must be at least 6 characters';
    if (form.password !== form.confirmPassword) e.confirmPassword = 'Passwords do not match';
    if (!form.location.trim()) e.location = 'Neighbourhood is required';
    if (!form.terms) e.terms = 'You must accept the terms';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (ev: React.FormEvent) => {
    ev.preventDefault();
    setApiError('');
    if (!validate()) return;
    setLoading(true);
    try {
      const res = await api.post<RegisterResponse>('/auth/register', {
        name:         `${form.givenName.trim()} ${form.familyName.trim()}`,
        email:        form.email.trim(),
        password:     form.password,
        neighborhood: form.location.trim(),
      });
      loginWithToken(res.token, res.user);
      showToast(`Welcome, ${form.givenName}! 🎉`, 'success');
      navigate('/explore');
    } catch (err: unknown) {
      setApiError(err instanceof Error ? err.message : 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen">
      {/* ── Left: illustrated brand panel ── */}
      <div className="relative hidden lg:flex lg:w-[48%] flex-col overflow-hidden">
        <img
          src="/hero-illustration.png"
          alt=""
          aria-hidden
          className="absolute inset-0 h-full w-full object-cover object-center"
          onError={e => { (e.currentTarget as HTMLImageElement).style.display = 'none'; }}
        />
        <div className="absolute inset-0 bg-gradient-to-br from-brand-900/90 via-brand-800/80 to-brand-700/70" />

        <div className="relative z-10 flex flex-1 flex-col justify-between p-10">
          <Logo variant="light" size="lg" linkTo="/" />

          <div>
            <h2 className="text-3xl font-black leading-tight text-white">
              Join your<br />neighbourhood today.
            </h2>
            <p className="mt-3 text-base text-brand-100 leading-relaxed max-w-sm">
              Neighbourly connects you with people nearby to share everyday items — saving money and building real community.
            </p>
            <ul className="mt-8 space-y-3">
              {BENEFITS.map(b => (
                <li key={b} className="flex items-center gap-3 text-sm text-brand-100">
                  <span className="flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full bg-white/20">
                    <Check size={13} className="text-white" />
                  </span>
                  {b}
                </li>
              ))}
            </ul>
          </div>

          <p className="text-xs text-brand-400">© {new Date().getFullYear()} Neighbourly</p>
        </div>
      </div>

      {/* ── Right: form panel ── */}
      <div className="flex flex-1 flex-col items-center justify-center overflow-y-auto bg-white px-6 py-12">
        <div className="w-full max-w-sm">
          <div className="mb-6 lg:hidden"><Logo /></div>

          <h1 className="text-2xl font-black text-stone-900">Create your account</h1>
          <p className="mt-1 text-sm text-stone-500">
            Already have an account?{' '}
            <Link to="/login" className="font-semibold text-brand-700 hover:text-brand-800">Log in</Link>
          </p>

          {apiError && (
            <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              <AlertCircle size={16} className="mt-0.5 flex-shrink-0" />
              <span>{apiError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <Input label="First name" placeholder="Rahul" value={form.givenName}
                onChange={e => set('givenName', e.target.value)} error={errors.givenName}
                icon={<User size={15} />} />
              <Input label="Last name" placeholder="Sharma" value={form.familyName}
                onChange={e => set('familyName', e.target.value)} error={errors.familyName} />
            </div>

            <Input label="Email" type="email" placeholder="you@example.com" value={form.email}
              onChange={e => set('email', e.target.value)} error={errors.email}
              icon={<Mail size={15} />} autoComplete="email" />

            <div>
              <Input label="Password" type={showPw ? 'text' : 'password'} placeholder="Min 6 characters"
                value={form.password} onChange={e => set('password', e.target.value)}
                error={errors.password} icon={<Lock size={15} />} autoComplete="new-password" />
              <button type="button" onClick={() => setShowPw(s => !s)}
                className="mt-1 flex items-center gap-1 text-xs text-stone-400 hover:text-stone-600">
                {showPw ? <EyeOff size={12} /> : <Eye size={12} />}
                {showPw ? 'Hide' : 'Show'} password
              </button>
            </div>

            <Input label="Confirm password" type={showPw ? 'text' : 'password'} placeholder="Repeat password"
              value={form.confirmPassword} onChange={e => set('confirmPassword', e.target.value)}
              error={errors.confirmPassword} icon={<Lock size={15} />} />

            <Input label="Your neighbourhood" placeholder="e.g. Koregaon Park, Bandra West"
              value={form.location} onChange={e => set('location', e.target.value)}
              error={errors.location} icon={<MapPin size={15} />} />

            <label className="flex cursor-pointer items-start gap-2.5">
              <input type="checkbox" checked={form.terms}
                onChange={e => set('terms', e.target.checked)}
                className="mt-0.5 rounded border-stone-300 accent-brand-600" />
              <span className="text-xs text-stone-500 leading-relaxed">
                I agree to the{' '}
                <span className="font-semibold text-brand-700 cursor-pointer hover:underline">Terms of Service</span>
                {' '}and{' '}
                <span className="font-semibold text-brand-700 cursor-pointer hover:underline">Privacy Policy</span>
              </span>
            </label>
            {errors.terms && <p className="text-xs text-red-500">{errors.terms}</p>}

            <Button type="submit" size="lg" fullWidth loading={loading}>
              Join Neighbourly <ArrowRight size={16} />
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
