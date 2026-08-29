import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  MapPin, Package, Inbox, Bell, MessageSquare,
  ArrowRight, Plus, Loader2, Star,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { UserAvatar } from '@/components/ui/UserAvatar';
import { EmptyState } from '@/components/ui/EmptyState';
import { useApp } from '@/context/AppContext';
import { api } from '@/services/api';
import type { ApiItem, ApiRequest, ApiNotification } from '@/types';

function formatDist(m: number) {
  return m < 1000 ? `${m}m away` : `${(m / 1000).toFixed(1)}km`;
}

export function DashboardPage() {
  const { currentUser, userLocation, isAuthenticated } = useApp();
  const [nearbyItems, setNearbyItems]     = useState<ApiItem[]>([]);
  const [myItems, setMyItems]             = useState<ApiItem[]>([]);
  const [sentRequests, setSentRequests]   = useState<ApiRequest[]>([]);
  const [receivedReqs, setReceivedReqs]   = useState<ApiRequest[]>([]);
  const [notifications, setNotifications] = useState<ApiNotification[]>([]);
  const [loading, setLoading]             = useState(true);

  const lat = userLocation.latitude  ?? currentUser?.location?.latitude;
  const lng = userLocation.longitude ?? currentUser?.location?.longitude;
  const locationLabel = userLocation.label
    ?? currentUser?.location?.locality
    ?? currentUser?.location?.city
    ?? currentUser?.neighborhood
    ?? null;

  const load = useCallback(async () => {
    if (!isAuthenticated) return;
    setLoading(true);
    try {
      const [mine, sent, recv, notifs] = await Promise.all([
        api.get<{ success: boolean; items: ApiItem[] }>('/items/mine'),
        api.get<{ success: boolean; requests: ApiRequest[] }>('/requests/sent'),
        api.get<{ success: boolean; requests: ApiRequest[] }>('/requests/received'),
        api.get<{ success: boolean; notifications: ApiNotification[] }>('/notifications'),
      ]);
      setMyItems(mine.items.slice(0, 4));
      setSentRequests(sent.requests.filter(r => r.status === 'ACCEPTED' || r.status === 'PENDING').slice(0, 4));
      setReceivedReqs(recv.requests.filter(r => r.status === 'PENDING').slice(0, 4));
      setNotifications(notifs.notifications.filter(n => !n.read).slice(0, 5));

      // Load nearby items if location available
      if (lat && lng) {
        const nearby = await api.get<{ success: boolean; items: ApiItem[] }>(
          `/items/nearby?lat=${lat}&lng=${lng}&radius=5000&limit=6`,
        );
        setNearbyItems(nearby.items);
      }
    } catch { /* non-critical */ }
    finally { setLoading(false); }
  }, [isAuthenticated, lat, lng]);

  useEffect(() => { load(); }, [load]);

  const activeBorrowing = sentRequests.filter(r => r.status === 'ACCEPTED');
  const pendingOutgoing = sentRequests.filter(r => r.status === 'PENDING');

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 size={32} className="animate-spin text-brand-500" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-stone-50 pb-24 md:pb-0">
      <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">

        {/* ── Header ── */}
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-4">
            {currentUser && (
              <UserAvatar src={currentUser.profilePhoto} name={currentUser.name} size="lg" verified={currentUser.verified} />
            )}
            <div>
              <h1 className="text-2xl font-black text-stone-900">
                Hello, {currentUser?.name?.split(' ')[0]} 👋
              </h1>
              {locationLabel && (
                <p className="mt-0.5 flex items-center gap-1 text-sm text-stone-500">
                  <MapPin size={13} className="text-brand-500" /> {locationLabel}
                </p>
              )}
              {!locationLabel && userLocation.loading && (
                <p className="mt-0.5 text-sm text-stone-400 animate-pulse">Detecting location…</p>
              )}
            </div>
          </div>
          <div className="flex gap-2">
            <Button to="/explore" variant="outline" size="sm">Find an Item</Button>
            <Button to="/lend" size="sm"><Plus size={14} /> Lend</Button>
          </div>
        </div>

        {/* ── Quick stats ── */}
        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            { label: 'Items listed',  value: currentUser?.itemsShared ?? myItems.length,             icon: Package,      color: 'bg-brand-50 text-brand-600' },
            { label: 'Exchanges',     value: currentUser?.successfulExchanges ?? 0,                   icon: Star,         color: 'bg-amber-50 text-amber-600' },
            { label: 'Pending requests', value: receivedReqs.length,                                  icon: Inbox,        color: 'bg-blue-50 text-blue-600' },
            { label: 'Unread alerts', value: notifications.length,                                    icon: Bell,         color: 'bg-rose-50 text-rose-500' },
          ].map(s => (
            <div key={s.label} className="rounded-2xl border border-stone-200 bg-white p-4 shadow-soft flex items-center gap-3">
              <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${s.color}`}>
                <s.icon size={18} />
              </div>
              <div>
                <p className="text-xl font-black text-stone-900">{s.value}</p>
                <p className="text-xs text-stone-400">{s.label}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-8 grid gap-8 lg:grid-cols-2">
          {/* ── Nearby Items ── */}
          <section>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-bold text-stone-900">Nearby items</h2>
              <Link to="/explore" className="text-xs font-semibold text-brand-600 hover:text-brand-700 flex items-center gap-1">
                See all <ArrowRight size={13} />
              </Link>
            </div>
            {!lat ? (
              <div className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
                Allow location access to see nearby items.
              </div>
            ) : nearbyItems.length === 0 ? (
              <EmptyState title="No nearby items yet" description="Be the first to list something in your area." />
            ) : (
              <div className="space-y-2">
                {nearbyItems.map(item => (
                  <Link key={item.id} to={`/resource/${item.id}`}
                    className="flex items-center gap-3 rounded-2xl border border-stone-200 bg-white p-3 shadow-soft transition-all hover:border-brand-200 hover:shadow-card-hover">
                    <div className="h-12 w-12 flex-shrink-0 overflow-hidden rounded-xl bg-stone-100">
                      {item.images[0]
                        ? <img src={item.images[0]} alt={item.title} className="h-full w-full object-cover" />
                        : <span className="flex h-full items-center justify-center text-xl">📦</span>}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-bold text-stone-900 truncate">{item.title}</p>
                      <p className="text-xs text-stone-400">{item.category} · {item.distanceMeters != null ? formatDist(item.distanceMeters) : ''}</p>
                    </div>
                    <span className={`text-xs font-bold ${item.status === 'AVAILABLE' ? 'text-brand-700' : 'text-stone-400'}`}>
                      {item.status === 'AVAILABLE' ? 'Free' : item.status.toLowerCase()}
                    </span>
                  </Link>
                ))}
              </div>
            )}
          </section>

          {/* ── My Items ── */}
          <section>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-bold text-stone-900">My listings</h2>
              <Link to="/profile" className="text-xs font-semibold text-brand-600 hover:text-brand-700 flex items-center gap-1">
                View all <ArrowRight size={13} />
              </Link>
            </div>
            {myItems.length === 0 ? (
              <EmptyState title="Nothing listed yet"
                description="Share your first item with the neighbourhood."
                action={<Button to="/lend" size="sm"><Plus size={13}/> Lend an item</Button>} />
            ) : (
              <div className="space-y-2">
                {myItems.map(item => (
                  <Link key={item.id} to={`/resource/${item.id}`}
                    className="flex items-center gap-3 rounded-2xl border border-stone-200 bg-white p-3 shadow-soft transition-all hover:border-brand-200">
                    <div className="h-12 w-12 flex-shrink-0 overflow-hidden rounded-xl bg-stone-100">
                      {item.images[0]
                        ? <img src={item.images[0]} alt={item.title} className="h-full w-full object-cover" />
                        : <span className="flex h-full items-center justify-center text-xl">📦</span>}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-bold text-stone-900 truncate">{item.title}</p>
                      <p className="text-xs text-stone-400">{item.category}</p>
                    </div>
                    <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                      item.status === 'AVAILABLE' ? 'bg-brand-50 text-brand-700' :
                      item.status === 'BORROWED'  ? 'bg-blue-50 text-blue-700'  : 'bg-stone-100 text-stone-500'
                    }`}>{item.status}</span>
                  </Link>
                ))}
              </div>
            )}
          </section>

          {/* ── Active Borrowing ── */}
          <section>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-bold text-stone-900">Currently borrowing</h2>
              <Link to="/requests" className="text-xs font-semibold text-brand-600 hover:text-brand-700 flex items-center gap-1">
                All requests <ArrowRight size={13} />
              </Link>
            </div>
            {activeBorrowing.length === 0 ? (
              <EmptyState title="Not borrowing anything"
                description="Browse nearby items and send a request."
                action={<Button to="/explore" size="sm">Explore items</Button>} />
            ) : (
              <div className="space-y-2">
                {activeBorrowing.map(r => {
                  const item = r.itemId as unknown as ApiItem;
                  return (
                    <div key={r.id} className="flex items-center gap-3 rounded-2xl border border-blue-200 bg-blue-50 p-3">
                      <div className="h-10 w-10 flex-shrink-0 overflow-hidden rounded-xl bg-white">
                        {typeof item === 'object' && item.images?.[0]
                          ? <img src={item.images[0]} alt="" className="h-full w-full object-cover" />
                          : <span className="flex h-full items-center justify-center text-lg">📦</span>}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-bold text-stone-900 truncate">
                          {typeof item === 'object' ? item.title : 'Item'}
                        </p>
                        {r.endDate && (
                          <p className="text-xs text-stone-400">
                            Return by {new Date(r.endDate).toLocaleDateString('en-IN')}
                          </p>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* ── Pending Incoming Requests ── */}
          <section>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-bold text-stone-900">Pending requests</h2>
              <Link to="/requests" className="text-xs font-semibold text-brand-600 hover:text-brand-700 flex items-center gap-1">
                Manage <ArrowRight size={13} />
              </Link>
            </div>
            {receivedReqs.length === 0 ? (
              <div className="rounded-2xl border border-stone-100 bg-white px-4 py-6 text-center text-sm text-stone-400">
                No pending requests for your items.
              </div>
            ) : (
              <div className="space-y-2">
                {receivedReqs.map(r => {
                  const borrower = r.borrowerId as unknown as { name: string; profilePhoto: string };
                  const item     = r.itemId     as unknown as ApiItem;
                  return (
                    <div key={r.id} className="flex items-center gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-3">
                      {typeof borrower === 'object' && (
                        <UserAvatar src={borrower.profilePhoto} name={borrower.name} size="sm" />
                      )}
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-bold text-stone-900 truncate">
                          {typeof borrower === 'object' ? borrower.name : 'Someone'} wants{' '}
                          <span className="text-brand-700">{typeof item === 'object' ? item.title : 'your item'}</span>
                        </p>
                      </div>
                      <Link to="/requests" className="text-xs font-bold text-amber-700 hover:underline">
                        Review
                      </Link>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>

        {/* ── Recent Notifications ── */}
        {notifications.length > 0 && (
          <section className="mt-8">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-bold text-stone-900">Recent notifications</h2>
              <Link to="/notifications" className="text-xs font-semibold text-brand-600 hover:text-brand-700 flex items-center gap-1">
                See all <ArrowRight size={13} />
              </Link>
            </div>
            <div className="space-y-2">
              {notifications.map(n => (
                <Link key={n._id} to={n.link || '/notifications'}
                  className="flex items-center gap-3 rounded-2xl border border-brand-200 bg-brand-50/50 px-4 py-3 transition-all hover:bg-brand-50">
                  <div className="h-2 w-2 flex-shrink-0 rounded-full bg-brand-500" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-stone-900 truncate">{n.title}</p>
                    <p className="text-xs text-stone-500 truncate">{n.body}</p>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
