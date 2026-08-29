import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Search, MapPin, ArrowRight, PiggyBank, Recycle,
  Users, HandHeart, Star, ChevronDown, Sparkles,
} from 'lucide-react';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { UserAvatar } from '@/components/ui/UserAvatar';
import { Button } from '@/components/ui/Button';
import { categories } from '@/data/mockData';
import { CategoryCard } from '@/components/CategoryCard';
import { useApp } from '@/context/AppContext';
import { api } from '@/services/api';
import type { ApiItem } from '@/types';

/* ─── Stats ─────────────────────────────────────────── */
const STATS = [
  { value: '2,450+', label: 'Active neighbours' },
  { value: '12,800+', label: 'Items shared' },
  { value: '98%', label: 'Happy borrowers' },
];

/* ─── How It Works steps ─────────────────────────────── */
const BORROW_STEPS = [
  { n: '01', img: '/step-01-discover.png', title: 'Discover',            desc: 'Find useful items available near you — tools, books, electronics and more.' },
  { n: '02', img: '/step-02-connect.png',  title: 'Connect / Send Request', desc: 'Send a request to the neighbour with a short message and your dates.' },
  { n: '03', img: '/step-03-borrow.png',   title: 'Borrow',              desc: 'Agree on availability, pickup details and duration.' },
  { n: '04', img: '/step-04-return.png',   title: 'Return & Rate',       desc: 'Return the item on time and leave a rating to build community trust.' },
];
const LEND_STEPS = [
  { n: '01', img: '/lend-01-list-item.png',        title: 'List Your Item',  desc: 'Add a photo, description and availability in under 2 minutes.' },
  { n: '02', img: '/lend-02-review-request..png',  title: 'Review Requests', desc: 'Accept or decline borrow requests from verified neighbours.' },
  { n: '03', img: '/lend-03-hand-over.png',        title: 'Hand It Over',    desc: 'Agree on a pickup time and share your item with the community.' },
  { n: '04', img: '/lend-04-earn-trust.png',       title: 'Earn Trust',      desc: 'Build your reputation and make your neighbourhood stronger.' },
];

/* ─── Why Share ─────────────────────────────────────── */
const WHY = [
  { icon: PiggyBank, color: 'bg-amber-50 text-amber-600',  title: 'Save Money',      desc: 'Borrow instead of buying things you only need occasionally.' },
  { icon: Recycle,   color: 'bg-teal-50 text-teal-600',    title: 'Reduce Waste',    desc: 'Give useful items a second life instead of letting them sit unused.' },
  { icon: Users,     color: 'bg-brand-50 text-brand-600',  title: 'Build Community', desc: 'Connect with trusted people living right next door.' },
  { icon: HandHeart, color: 'bg-rose-50 text-rose-500',    title: 'Share Easily',    desc: 'Lend what you have and help someone around you today.' },
];

/* ─── Impact numbers ────────────────────────────────── */
const IMPACT = [
  { value: '12,800+', label: 'Items Shared',          sub: 'and counting' },
  { value: '2,450+',  label: 'Neighbour Connections', sub: 'across the city' },
  { value: '9,600+',  label: 'Resources Reused',      sub: 'instead of purchased' },
  { value: '4.8',     label: 'Average Rating',        sub: 'community trust score' },
];

export function LandingPage() {
  const navigate = useNavigate();
  const { showToast, userLocation } = useApp();
  const [search, setSearch] = useState('');
  const [mode, setMode] = useState<'borrow' | 'lend'>('borrow');

  // Dynamic location label — suburb > city > loading state > fallback
  const locationLabel = userLocation.loading
    ? null
    : (userLocation.label ?? null);

  const steps = mode === 'borrow' ? BORROW_STEPS : LEND_STEPS;

  // Load real nearby items + recent lenders from API when location is available
  const [nearbyItems, setNearbyItems] = useState<ApiItem[]>([]);
  const lat = userLocation.latitude;
  const lng = userLocation.longitude;

  useEffect(() => {
    if (!lat || !lng) return;
    api.get<{ success: boolean; items: ApiItem[] }>(
      `/items/nearby?lat=${lat}&lng=${lng}&radius=5000&limit=8`,
    ).then(r => setNearbyItems(r.items)).catch(() => {});
  }, [lat, lng]);

  return (
    <div className="min-h-screen bg-white">
      <Navbar />

      {/* ══════════════════════════════════════════
          HERO — illustration is absolute background,
          content sits on top via z-10
      ══════════════════════════════════════════ */}
      <section className="relative min-h-[820px] overflow-hidden pt-16 pb-0 sm:min-h-[880px] lg:min-h-[960px]">

        {/* ── Background: illustration fills the entire hero ── */}
        <div
          className="absolute inset-0 z-0"
          style={{
            backgroundImage: 'url(/hero-illustration.png)',
            backgroundSize: 'cover',
            backgroundPosition: 'center center',
            backgroundRepeat: 'no-repeat',
          }}
          aria-hidden="true"
        />

        {/* ── Overlay: white fade from top so text is readable ── */}
        <div className="absolute inset-0 z-10 bg-gradient-to-b from-white via-white/85 via-40% to-transparent" />

        {/* ── Foreground content ── */}
        <div className="relative z-20 mx-auto max-w-4xl px-4 pt-8 pb-16 text-center sm:px-6 sm:pt-12 lg:px-8 lg:pt-16">

          {/* Eyebrow badge */}
          <div className="inline-flex items-center gap-2 rounded-full bg-brand-50 px-4 py-1.5 text-xs font-semibold text-brand-700 ring-1 ring-brand-200">
            <span className="h-1.5 w-1.5 rounded-full bg-brand-500" />
            {locationLabel
              ? `Community sharing — ${locationLabel}`
              : 'Community sharing near you'}
          </div>

          {/* Headline */}
          <h1 className="mt-5 text-5xl font-black leading-[1.08] tracking-tight text-stone-900 text-balance sm:text-6xl lg:text-7xl">
            Share more.<br />
            Live better.<br />
            <span className="text-brand-600">Together.</span>
          </h1>

          <p className="mt-5 text-lg text-stone-500 leading-relaxed max-w-xl mx-auto">
            Borrow, lend &amp; share with neighbours — save money, reduce waste, build community.
          </p>

          {/* Search bar */}
          <div className="mt-8 mx-auto max-w-lg">
            <div className="flex gap-2 rounded-2xl border border-stone-200 bg-white p-1.5 shadow-card-hover">
              <div className="relative flex-1">
                <Search size={18} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400" />
                <input
                  type="text"
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && navigate(`/explore?q=${encodeURIComponent(search)}`)}
                  placeholder="What are you looking for?"
                  className="w-full rounded-xl py-3 pl-10 pr-3 text-sm text-stone-800 placeholder:text-stone-400 focus:outline-none bg-transparent"
                />
              </div>
              <button
                onClick={() => navigate(`/explore?q=${encodeURIComponent(search)}`)}
                className="rounded-xl bg-brand-700 px-5 py-3 text-sm font-semibold text-white shadow-brand transition-all hover:bg-brand-800 active:scale-95"
              >
                Find nearby
              </button>
            </div>

            {/* Location */}
            <div className="mt-3 flex items-center justify-center gap-1.5 text-sm text-stone-500">
              <MapPin size={14} className="text-brand-500" />
              {userLocation.loading ? (
                <span className="animate-pulse text-stone-400">Detecting your location…</span>
              ) : locationLabel ? (
                <span>Resources near <strong className="text-stone-700">{locationLabel}</strong></span>
              ) : (
                <span>Resources near you</span>
              )}
              <ChevronDown size={13} className="text-stone-400" />
            </div>
          </div>

          {/* Stats */}
          <div className="mt-8 flex items-center justify-center gap-8 sm:gap-12">
            {STATS.map(s => (
              <div key={s.label} className="text-center">
                <p className="text-2xl font-black text-stone-900">{s.value}</p>
                <p className="text-xs font-medium text-stone-400">{s.label}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Scroll hint — sits at bottom edge of hero */}
        <div className="absolute bottom-4 left-1/2 z-20 -translate-x-1/2">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white/90 shadow-card ring-1 ring-stone-100 backdrop-blur-sm">
            <ChevronDown size={18} className="animate-bounce text-stone-400" />
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════
          NEARBY ITEMS
      ══════════════════════════════════════════ */}
      <section className="pt-20 pb-16 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="text-3xl font-black text-stone-900">Things your neighbours are sharing</h2>
              <p className="mt-1 text-stone-500">Useful things, available nearby.</p>
            </div>
            <Link to="/explore" className="inline-flex items-center gap-1.5 text-sm font-bold text-brand-700 hover:text-brand-800">
              Explore all items <ArrowRight size={16} />
            </Link>
          </div>

          {/* Category chips */}
          <div className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-4 lg:grid-cols-8">
            {categories.map(c => (
              <CategoryCard key={c.name} name={c.name} icon={c.icon} count={c.count} />
            ))}
          </div>

          {/* Item grid — real API or empty state */}
          <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {nearbyItems.length > 0 ? nearbyItems.map(item => (
              <Link key={item.id} to={`/resource/${item.id}`}
                className="group flex flex-col overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-soft transition-all duration-300 hover:-translate-y-1 hover:border-brand-200 hover:shadow-card-hover">
                <div className="relative aspect-[4/3] overflow-hidden bg-stone-100">
                  {item.images[0]
                    ? <img src={item.images[0]} alt={item.title} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
                    : <div className="flex h-full items-center justify-center text-stone-300 text-5xl">📦</div>}
                  <span className={`absolute left-3 top-3 rounded-full px-2.5 py-1 text-xs font-semibold ${item.status === 'AVAILABLE' ? 'bg-brand-600/90 text-white' : 'bg-stone-700/80 text-white'}`}>
                    {item.status === 'AVAILABLE' ? '● Available' : item.status.toLowerCase()}
                  </span>
                </div>
                <div className="flex flex-1 flex-col p-4">
                  <h3 className="text-sm font-bold text-stone-900 leading-snug">{item.title}</h3>
                  <p className="mt-0.5 text-xs text-stone-500">{item.category}</p>
                  {item.distanceMeters != null && (
                    <p className="mt-1 flex items-center gap-1 text-xs text-brand-600">
                      <MapPin size={11} /> {item.distanceMeters < 1000 ? `${item.distanceMeters}m` : `${(item.distanceMeters/1000).toFixed(1)}km`} away
                    </p>
                  )}
                  <p className="mt-auto pt-2 text-xs font-bold text-brand-700">
                    {item.pricePerDay ? `₹${item.pricePerDay}/day` : 'Free'}
                  </p>
                </div>
              </Link>
            )) : (
              <div className="col-span-full py-8 text-center text-stone-400 text-sm">
                {lat ? 'No items found nearby yet. Be the first to list something!' : (
                  <span>
                    <Link to="/login" className="text-brand-600 font-semibold hover:underline">Log in</Link>
                    {' '}to see items available near you.
                  </span>
                )}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════
          HOW IT WORKS
      ══════════════════════════════════════════ */}
      <section id="how-it-works" className="py-20 bg-stone-50">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h2 className="text-3xl font-black text-stone-900">How Neighbourly works</h2>
            <p className="mt-2 text-stone-500">Sharing with your neighbours is simple.</p>
          </div>

          {/* Mode toggle */}
          <div className="mt-6 flex justify-center">
            <div className="flex rounded-2xl bg-white p-1 shadow-soft ring-1 ring-stone-200">
              {(['borrow', 'lend'] as const).map(m => (
                <button
                  key={m}
                  onClick={() => setMode(m)}
                  className={`rounded-xl px-8 py-2.5 text-sm font-bold capitalize transition-all ${
                    mode === m
                      ? 'bg-brand-700 text-white shadow-brand'
                      : 'text-stone-500 hover:text-stone-800'
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>
          </div>

          {/* Steps */}
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((step, i) => (
              <div
                key={step.n}
                className="relative flex flex-col overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-soft transition-all duration-300 hover:-translate-y-1 hover:shadow-card-hover"
              >
                {/* Connector arrow between cards — desktop only */}
                {i < steps.length - 1 && (
                  <div className="absolute -right-3 top-[42%] z-10 hidden lg:flex h-6 w-6 items-center justify-center rounded-full bg-brand-100 text-brand-600 shadow-soft">
                    <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
                      <path d="M2 5h6M6 3l2 2-2 2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  </div>
                )}

                {/* Illustration */}
                <div className="relative overflow-hidden bg-brand-50" style={{ aspectRatio: '4/3' }}>
                  <img
                    src={step.img}
                    alt={step.title}
                    className="h-full w-full object-cover object-center transition-transform duration-500 hover:scale-105"
                    onError={e => {
                      // Fallback: show a green placeholder if image not yet placed in public/
                      const el = e.currentTarget;
                      el.style.display = 'none';
                      const fb = el.nextElementSibling as HTMLElement;
                      if (fb) fb.style.display = 'flex';
                    }}
                  />
                  {/* Placeholder shown only when image file is missing */}
                  <div
                    className="hidden h-full w-full flex-col items-center justify-center gap-2 bg-brand-50"
                    style={{ display: 'none' }}
                  >
                    <span className="text-4xl font-black text-brand-200">{step.n}</span>
                    <span className="text-xs text-brand-300 text-center px-4">{step.title}</span>
                  </div>
                </div>

                {/* Card body */}
                <div className="flex flex-1 flex-col p-5">
                  {/* Step number + title row */}
                  <div className="flex items-center gap-3">
                    <span className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-xl bg-brand-50 text-sm font-black text-brand-600 ring-1 ring-brand-100">
                      {step.n}
                    </span>
                    <h3 className="text-base font-bold text-stone-900 leading-tight">{step.title}</h3>
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-stone-500">{step.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════
          WHY NEIGHBOURS SHARE
      ══════════════════════════════════════════ */}
      <section className="py-20 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="lg:grid lg:grid-cols-2 lg:gap-16 lg:items-center">
            {/* Left text */}
            <div>
              <h2 className="text-3xl font-black text-stone-900">Why neighbours share</h2>
              <p className="mt-3 text-stone-500 max-w-md leading-relaxed">
                Sharing makes everyday life simpler, lighter, and more connected. Every item borrowed is a purchase avoided.
              </p>
              <div className="mt-8 grid gap-4 sm:grid-cols-2">
                {WHY.map(item => (
                  <div key={item.title} className="flex gap-4">
                    <div className={`flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-2xl ${item.color}`}>
                      <item.icon size={20} />
                    </div>
                    <div>
                      <h3 className="font-bold text-stone-900">{item.title}</h3>
                      <p className="mt-0.5 text-sm text-stone-500 leading-relaxed">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-8 flex gap-3">
                <Button to="/explore" size="md">Explore items</Button>
                <Button to="/lend" variant="outline" size="md">Lend something</Button>
              </div>
            </div>

            {/* Right — community CTA (static — no mock user data) */}
            <div className="mt-12 lg:mt-0">
              <div className="rounded-3xl bg-stone-50 p-6 ring-1 ring-stone-100">
                <p className="text-xs font-bold uppercase tracking-wider text-stone-400">Your neighbourhood is sharing</p>
                <div className="mt-4 space-y-3">
                  {[
                    { name: 'Drill & power tools', emoji: '🔧', desc: 'Most shared item this week' },
                    { name: 'Camping equipment',   emoji: '🏕️', desc: 'Popular in your area' },
                    { name: 'Books & textbooks',   emoji: '📚', desc: '42 items available nearby' },
                    { name: 'Kitchen appliances',  emoji: '🍳', desc: 'Free to borrow' },
                  ].map(item => (
                    <Link key={item.name} to="/explore"
                      className="flex items-center gap-3 rounded-2xl bg-white p-3 shadow-soft ring-1 ring-stone-100 transition-all hover:ring-brand-200">
                      <span className="text-2xl">{item.emoji}</span>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-bold text-stone-900 truncate">{item.name}</p>
                        <p className="text-xs text-stone-400">{item.desc}</p>
                      </div>
                      <ArrowRight size={14} className="text-stone-400" />
                    </Link>
                  ))}
                </div>
                <div className="mt-4 text-center">
                  <Link to="/explore" className="text-xs font-semibold text-brand-600 hover:text-brand-700">
                    Browse all items →
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════
          COMMUNITY IMPACT
      ══════════════════════════════════════════ */}
      <section className="py-20 bg-brand-700 relative overflow-hidden">
        {/* BG illustration */}
        <img
          src="/cta-illustration.png"
          alt=""
          aria-hidden
          className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-20"
          onError={e => { (e.currentTarget as HTMLImageElement).style.display = 'none'; }}
        />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h2 className="text-3xl font-black text-white">Sharing creates a better neighbourhood</h2>
            <p className="mt-3 text-brand-100 max-w-lg mx-auto leading-relaxed">
              Every borrowed item is a purchase avoided. Every exchange builds a connection.
              Together, we reduce waste and strengthen the community.
            </p>
          </div>
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {IMPACT.map(item => (
              <div key={item.label} className="rounded-2xl bg-white/10 p-6 text-center ring-1 ring-white/20 backdrop-blur-sm">
                <p className="text-4xl font-black text-white">{item.value}</p>
                <p className="mt-1 text-sm font-bold text-brand-100">{item.label}</p>
                <p className="text-xs text-brand-200">{item.sub}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════
          FINAL CTA
      ══════════════════════════════════════════ */}
      <section className="py-20 bg-white relative overflow-hidden">
        <div className="mx-auto max-w-3xl px-4 text-center sm:px-6 lg:px-8">
          <div className="inline-flex h-16 w-16 items-center justify-center rounded-3xl bg-brand-50 text-brand-600 mb-5">
            <Sparkles size={30} />
          </div>
          <h2 className="text-4xl font-black text-stone-900 text-balance">
            Have something useful to share?
          </h2>
          <p className="mt-4 text-lg text-stone-500">
            Someone nearby might need it. List your item in under 2 minutes.
          </p>
          <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
            <Button to="/lend" size="lg">
              <Sparkles size={18} /> Lend an Item
            </Button>
            <Button to="/explore" variant="outline" size="lg">
              Explore nearby <ArrowRight size={18} />
            </Button>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}

/* ─── Inline SVG fallback when hero-illustration.png is absent ─── */
function HeroFallback() {
  return (
    <div className="w-full bg-gradient-to-b from-[#d4ecd9] to-[#f5f0e8] flex items-end justify-center" style={{ minHeight: 340 }}>
      <svg viewBox="0 0 900 340" xmlns="http://www.w3.org/2000/svg" className="w-full" aria-hidden>
        <ellipse cx="450" cy="360" rx="600" ry="180" fill="#c8e6c9" opacity="0.5"/>
        {/* House L */}
        <rect x="120" y="160" width="160" height="180" rx="4" fill="#fdf6ec"/>
        <polygon points="100,160 200,90 300,160" fill="#c0392b"/>
        <rect x="160" y="220" width="45" height="60" rx="3" fill="#6b4423"/>
        <rect x="130" y="195" width="50" height="40" rx="2" fill="#a8d8ea"/>
        <rect x="220" y="195" width="50" height="40" rx="2" fill="#a8d8ea"/>
        {/* House C */}
        <rect x="370" y="140" width="160" height="200" rx="4" fill="#fefefe"/>
        <polygon points="350,140 450,68 550,140" fill="#2e7d32"/>
        <rect x="415" y="215" width="50" height="70" rx="3" fill="#4e342e"/>
        <rect x="380" y="180" width="50" height="40" rx="2" fill="#a8d8ea"/>
        <rect x="470" y="180" width="50" height="40" rx="2" fill="#a8d8ea"/>
        {/* House R */}
        <rect x="620" y="165" width="150" height="175" rx="4" fill="#e8f5e9"/>
        <polygon points="600,165 695,95 790,165" fill="#e67e22"/>
        <rect x="660" y="225" width="44" height="58" rx="3" fill="#37474f"/>
        <rect x="630" y="200" width="48" height="38" rx="2" fill="#a8d8ea"/>
        <rect x="712" y="200" width="48" height="38" rx="2" fill="#a8d8ea"/>
        {/* People */}
        <circle cx="305" cy="220" r="18" fill="#f4a261"/>
        <rect x="293" y="238" width="24" height="50" rx="8" fill="#e91e63"/>
        <circle cx="395" cy="215" r="18" fill="#c68642"/>
        <rect x="383" y="233" width="24" height="52" rx="8" fill="#1565c0"/>
        {/* Trees */}
        <ellipse cx="80" cy="200" rx="45" ry="55" fill="#4a8c5c"/>
        <rect x="74" y="240" width="12" height="100" fill="#7d5e2a"/>
        <ellipse cx="830" cy="195" rx="48" ry="58" fill="#3d7a4e"/>
        <rect x="824" y="238" width="12" height="100" fill="#7d5e2a"/>
        {/* Ground */}
        <rect x="0" y="310" width="900" height="30" fill="#c8b99a"/>
      </svg>
    </div>
  );
}
