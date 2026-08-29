import { useState, useEffect, useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Bell, Menu, X, ChevronDown, Compass, Inbox, Plus,
  User as UserIcon, LogOut, Settings, MessageSquare,
} from 'lucide-react';
import { Logo } from '@/components/Logo';
import { UserAvatar } from '@/components/ui/UserAvatar';
import { useApp } from '@/context/AppContext';
import { api } from '@/services/api';
import type { ApiNotification } from '@/types';

const NAV_LINKS = [
  { to: '/explore',       label: 'Explore' },
  { to: '/requests',      label: 'Requests' },
  { to: '/conversations', label: 'Messages' },
  { to: '/lend',          label: 'Lend an Item' },
  { to: '/#how-it-works', label: 'How It Works', anchor: 'how-it-works' },
];

export function Navbar() {
  const location = useLocation();
  const navigate = useNavigate();
  const { isAuthenticated, currentUser, logout } = useApp();

  const [scrolled, setScrolled]   = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifOpen, setNotifOpen]   = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [apiNotifs, setApiNotifs]   = useState<ApiNotification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [chatUnread, setChatUnread]   = useState(0);

  const notifRef   = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  // Fetch real notification count when authenticated
  useEffect(() => {
    if (!isAuthenticated) { setApiNotifs([]); setUnreadCount(0); return; }
    const load = () => {
      api.get<{ success: boolean; notifications: ApiNotification[]; unreadCount: number }>(
        '/notifications',
      ).then(res => {
        setApiNotifs(res.notifications.slice(0, 5));
        setUnreadCount(res.unreadCount);
      }).catch(() => {});
      api.get<{ success: boolean; count: number }>('/chat/unread-count')
        .then(r => setChatUnread(r.count))
        .catch(() => {});
    };
    load();
    const interval = setInterval(load, 30000); // poll every 30s
    return () => clearInterval(interval);
  }, [isAuthenticated]);

  const markAllReadAPI = async () => {
    await api.patch('/notifications/read-all', {}).catch(() => {});
    setApiNotifs(prev => prev.map(n => ({ ...n, read: true })));
    setUnreadCount(0);
  };

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false); setNotifOpen(false); setProfileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const handle = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) setNotifOpen(false);
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) setProfileOpen(false);
    };
    document.addEventListener('mousedown', handle);
    return () => document.removeEventListener('mousedown', handle);
  }, []);

  const isActive = (path: string) => {
    if (path.startsWith('/#')) return false;
    return location.pathname === path || location.pathname.startsWith(path + '/');
  };

  // Handle smooth-scroll for anchor links like /#how-it-works
  const handleNavClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    link: { to: string; anchor?: string },
  ) => {
    if (!link.anchor) return; // normal link — let router handle it
    e.preventDefault();
    if (location.pathname === '/') {
      // Already on landing — just scroll
      document.getElementById(link.anchor)?.scrollIntoView({ behavior: 'smooth' });
    } else {
      // Navigate to landing then scroll after paint
      navigate('/');
      setTimeout(() => {
        document.getElementById(link.anchor!)?.scrollIntoView({ behavior: 'smooth' });
      }, 300);
    }
  };

  function timeAgoShort(d: string) {
    const m = Math.floor((Date.now() - new Date(d).getTime()) / 60000);
    if (m < 1) return 'now';
    if (m < 60) return `${m}m`;
    const h = Math.floor(m / 60);
    if (h < 24) return `${h}h`;
    return `${Math.floor(h/24)}d`;
  }

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
          scrolled ? 'bg-white/95 backdrop-blur-md shadow-soft border-b border-stone-100' : 'bg-white'
        }`}
      >
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          {/* Left: Logo + nav */}
          <div className="flex items-center gap-8">
            <Logo />
            <nav className="hidden items-center gap-1 lg:flex">
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.to}
                  to={link.anchor ? '/' : link.to}
                  onClick={(e) => handleNavClick(e as React.MouseEvent<HTMLAnchorElement>, link)}
                  className={`rounded-lg px-3.5 py-2 text-sm font-semibold transition-colors ${
                    isActive(link.to)
                      ? 'bg-brand-50 text-brand-700'
                      : 'text-stone-600 hover:bg-stone-50 hover:text-stone-900'
                  }`}
                >
                  {link.label}
                </Link>
              ))}
            </nav>
          </div>

          {/* Right: actions */}
          <div className="flex items-center gap-2">
            {isAuthenticated && (
              <div ref={notifRef} className="relative">
                <button
                  onClick={() => { setNotifOpen(o => !o); setProfileOpen(false); }}
                  className="relative rounded-lg p-2 text-stone-600 hover:bg-stone-100 transition-colors"
                  aria-label="Notifications"
                >
                  <Bell size={20} />
                  {unreadCount > 0 && (
                    <span className="absolute right-1 top-1 flex h-4 w-4 items-center justify-center rounded-full bg-brand-600 text-[10px] font-bold text-white">
                      {unreadCount > 9 ? '9+' : unreadCount}
                    </span>
                  )}
                </button>

                {notifOpen && (
                  <div className="absolute right-0 top-full mt-2 w-80 animate-scale-in rounded-2xl border border-stone-200 bg-white shadow-card-hover overflow-hidden">
                    <div className="flex items-center justify-between px-4 py-3 border-b border-stone-100">
                      <span className="text-sm font-bold text-stone-900">Notifications</span>
                      {unreadCount > 0 && (
                        <button onClick={markAllReadAPI} className="text-xs font-semibold text-brand-600 hover:text-brand-700">
                          Mark all read
                        </button>
                      )}
                    </div>
                    <div className="max-h-72 overflow-y-auto">
                      {apiNotifs.length === 0 ? (
                        <p className="py-8 text-center text-sm text-stone-400">No notifications</p>
                      ) : (
                        apiNotifs.map(n => (
                          <Link
                            key={n._id}
                            to={n.link || '/notifications'}
                            onClick={() => setNotifOpen(false)}
                            className={`flex gap-3 px-4 py-3 border-b border-stone-50 last:border-0 hover:bg-stone-50 ${!n.read ? 'bg-brand-50/50' : ''}`}
                          >
                            <div className={`mt-0.5 h-2 w-2 flex-shrink-0 rounded-full ${!n.read ? 'bg-brand-500' : 'bg-transparent'}`} />
                            <div className="flex-1 min-w-0">
                              <p className="text-xs font-semibold text-stone-800 truncate">{n.title}</p>
                              <p className="text-xs text-stone-500 truncate">{n.body}</p>
                              <p className="mt-0.5 text-[10px] text-stone-400">{timeAgoShort(n.createdAt)}</p>
                            </div>
                          </Link>
                        ))
                      )}
                    </div>
                    <div className="border-t border-stone-100 px-4 py-2.5">
                      <Link to="/notifications" className="block text-center text-xs font-semibold text-brand-600 hover:text-brand-700">
                        View all notifications
                      </Link>
                    </div>
                  </div>
                )}
              </div>
            )}

            {isAuthenticated && currentUser ? (
              <div ref={profileRef} className="relative hidden md:block">
                <button
                  onClick={() => { setProfileOpen(o => !o); setNotifOpen(false); }}
                  className="flex items-center gap-2 rounded-xl px-2 py-1.5 transition-colors hover:bg-stone-100"
                >
                  <UserAvatar src={currentUser.profilePhoto || currentUser.email} name={currentUser.name} size="sm" verified={currentUser.verified} />
                  <span className="text-sm font-semibold text-stone-800">{currentUser.name}</span>
                  <ChevronDown size={14} className="text-stone-400" />
                </button>
                {profileOpen && (
                  <div className="absolute right-0 top-full mt-2 w-52 animate-scale-in rounded-2xl border border-stone-200 bg-white shadow-card-hover overflow-hidden">
                    <div className="px-4 py-3 border-b border-stone-100">
                      <p className="text-sm font-bold text-stone-900">{currentUser.name}</p>
                      <p className="text-xs text-stone-400">{currentUser.location?.locality || currentUser.neighborhood}</p>
                    </div>
                    <div className="py-1">
                      <Link to="/profile" className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-stone-700 hover:bg-stone-50">
                        <UserIcon size={15} className="text-stone-400" /> My Profile
                      </Link>
                      <Link to="/requests" className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-stone-700 hover:bg-stone-50">
                        <Inbox size={15} className="text-stone-400" /> My Requests
                      </Link>
                      <Link to="/lend" className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-stone-700 hover:bg-stone-50">
                        <Settings size={15} className="text-stone-400" /> Lend an Item
                      </Link>
                    </div>
                    <div className="border-t border-stone-100 py-1">
                      <button
                        onClick={() => { logout(); navigate('/'); }}
                        className="flex w-full items-center gap-2.5 px-4 py-2.5 text-sm text-red-500 hover:bg-red-50"
                      >
                        <LogOut size={15} /> Log Out
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="hidden items-center gap-2 md:flex">
                <Link
                  to="/login"
                  className="rounded-lg px-4 py-2 text-sm font-semibold text-stone-600 transition-colors hover:bg-stone-100 hover:text-stone-900"
                >
                  Log In
                </Link>
                <Link
                  to="/signup"
                  className="rounded-xl bg-brand-700 px-4 py-2 text-sm font-semibold text-white shadow-brand transition-all hover:bg-brand-800 active:scale-[0.98]"
                >
                  Join Neighbourly
                </Link>
              </div>
            )}

            <button
              onClick={() => setMobileOpen(o => !o)}
              className="rounded-lg p-2 text-stone-600 hover:bg-stone-100 transition-colors lg:hidden"
              aria-label="Toggle menu"
            >
              {mobileOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        {mobileOpen && (
          <div className="border-t border-stone-100 bg-white px-4 pb-4 pt-3 lg:hidden animate-fade-in">
            <nav className="flex flex-col gap-1">
              {NAV_LINKS.map(link => (
                <Link
                  key={link.to}
                  to={link.anchor ? '/' : link.to}
                  onClick={(e) => handleNavClick(e as React.MouseEvent<HTMLAnchorElement>, link)}
                  className={`rounded-xl px-4 py-3 text-sm font-semibold transition-colors ${
                    isActive(link.to) ? 'bg-brand-50 text-brand-700' : 'text-stone-700 hover:bg-stone-50'
                  }`}
                >
                  {link.label}
                </Link>
              ))}
              <div className="mt-2 flex flex-col gap-2 border-t border-stone-100 pt-3">
                {isAuthenticated ? (
                  <>
                    <Link to="/profile" className="rounded-xl bg-stone-50 px-4 py-3 text-sm font-semibold text-stone-700 hover:bg-stone-100">
                      My Profile
                    </Link>
                    <button onClick={() => { logout(); navigate('/'); }} className="rounded-xl px-4 py-3 text-sm font-semibold text-red-500 hover:bg-red-50 text-left">
                      Log Out
                    </button>
                  </>
                ) : (
                  <>
                    <Link to="/login" className="rounded-xl bg-stone-50 px-4 py-3 text-center text-sm font-semibold text-stone-700 hover:bg-stone-100">
                      Log In
                    </Link>
                    <Link to="/signup" className="rounded-xl bg-brand-700 px-4 py-3 text-center text-sm font-semibold text-white shadow-brand hover:bg-brand-800">
                      Join Neighbourly
                    </Link>
                  </>
                )}
              </div>
            </nav>
          </div>
        )}
      </header>

      {/* Mobile bottom nav — only when authenticated */}
      {isAuthenticated && (
        <nav className="fixed bottom-0 inset-x-0 z-40 flex items-center justify-around border-t border-stone-100 bg-white/95 px-2 py-2 backdrop-blur-md md:hidden">
          {[
            { to: '/explore',  icon: Compass,       label: 'Explore' },
            { to: '/requests', icon: Inbox,          label: 'Requests' },
          ].map(({ to, icon: Icon, label }) => (
            <Link key={to} to={to} className={`flex flex-col items-center gap-0.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition-colors ${location.pathname.startsWith(to) ? 'text-brand-700' : 'text-stone-400 hover:text-stone-600'}`}>
              <Icon size={20} />
              {label}
            </Link>
          ))}
          <Link to="/lend" className="flex flex-col items-center gap-0.5 text-xs font-semibold text-stone-400 hover:text-stone-600">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-brand-700 text-white shadow-brand">
              <Plus size={20} />
            </div>
            <span className="mt-0.5">Lend</span>
          </Link>
          <Link to="/conversations" className={`relative flex flex-col items-center gap-0.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition-colors ${location.pathname.startsWith('/conversations') || location.pathname.startsWith('/messages') ? 'text-brand-700' : 'text-stone-400 hover:text-stone-600'}`}>
            <MessageSquare size={20} />
            {chatUnread > 0 && <span className="absolute right-1 top-0 h-2 w-2 rounded-full bg-brand-600" />}
            Chat
          </Link>
          <Link to="/notifications" className={`relative flex flex-col items-center gap-0.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition-colors ${location.pathname.startsWith('/notifications') ? 'text-brand-700' : 'text-stone-400 hover:text-stone-600'}`}>
            <Bell size={20} />
            {unreadCount > 0 && <span className="absolute right-1 top-0 h-2 w-2 rounded-full bg-brand-600" />}
            Alerts
          </Link>
          <Link to="/profile" className={`flex flex-col items-center gap-0.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition-colors ${location.pathname.startsWith('/profile') ? 'text-brand-700' : 'text-stone-400 hover:text-stone-600'}`}>
            <UserIcon size={20} />
            Profile
          </Link>
        </nav>
      )}
    </>
  );
}
