import { useState, useEffect, useRef, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  Star, Package, Heart, BookOpen, Settings,
  MapPin, Shield, Plus, Camera, Loader2,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { UserAvatar } from '@/components/ui/UserAvatar';
import { Rating } from '@/components/ui/Rating';
import { EmptyState } from '@/components/ui/EmptyState';
import { RequestStatusBadge } from '@/components/ui/RequestStatus';
import { useApp } from '@/context/AppContext';
import { api } from '@/services/api';
import type { ApiItem, ApiRequest } from '@/types';

type Tab = 'items' | 'borrowing' | 'reviews' | 'saved';

interface ApiReview {
  _id: string;
  reviewerId: { _id: string; name: string; profilePhoto: string };
  rating: number;
  comment: string;
  role: string;
  createdAt: string;
}

const TABS: { key: Tab; label: string; icon: React.ComponentType<{ size?: number }> }[] = [
  { key: 'items',     label: 'My Items',  icon: Package  },
  { key: 'borrowing', label: 'Borrowing', icon: BookOpen },
  { key: 'reviews',   label: 'Reviews',   icon: Star     },
  { key: 'saved',     label: 'Saved',     icon: Heart    },
];

export function ProfilePage() {
  const { currentUser, isAuthenticated, showToast, refreshUser, savedItems, toggleSave } = useApp();
  const [tab, setTab]             = useState<Tab>('items');
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Real API data
  const [myItems, setMyItems]         = useState<ApiItem[]>([]);
  const [borrowing, setBorrowing]     = useState<ApiRequest[]>([]);
  const [reviews, setReviews]         = useState<ApiReview[]>([]);
  const [savedApiItems, setSavedApiItems] = useState<ApiItem[]>([]);
  const [loading, setLoading]         = useState(true);

  const load = useCallback(async () => {
    if (!isAuthenticated || !currentUser) return;
    setLoading(true);
    try {
      const [mine, sent, rev] = await Promise.all([
        api.get<{ success: boolean; items: ApiItem[] }>('/items/mine'),
        api.get<{ success: boolean; requests: ApiRequest[] }>('/requests/sent'),
        api.get<{ success: boolean; reviews: ApiReview[]; averageRating: number | null }>(`/reviews/user/${currentUser.id}`),
      ]);
      setMyItems(mine.items);
      setBorrowing(sent.requests);
      setReviews(rev.reviews);

      // Saved items: fetch each saved ID that's stored in AppContext/localStorage
      if (savedItems.length > 0) {
        const results = await Promise.allSettled(
          savedItems.map(id => api.get<{ success: boolean; item: ApiItem }>(`/items/${id}`)),
        );
        setSavedApiItems(
          results
            .filter(r => r.status === 'fulfilled')
            .map(r => (r as PromiseFulfilledResult<{ success: boolean; item: ApiItem }>).value.item),
        );
      } else {
        setSavedApiItems([]);
      }
    } catch { /* non-critical */ }
    finally { setLoading(false); }
  }, [isAuthenticated, currentUser, savedItems]);

  useEffect(() => { load(); }, [load]);

  if (!isAuthenticated || !currentUser) return null;

  const stats = [
    { label: 'Items shared',  value: currentUser.itemsShared },
    { label: 'Exchanges',     value: currentUser.successfulExchanges },
    { label: 'Rating',        value: currentUser.rating > 0 ? currentUser.rating.toFixed(1) : '—' },
  ];

  async function handlePhotoChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const formData = new FormData();
    formData.append('image', file);
    setUploadingPhoto(true);
    try {
      const token = localStorage.getItem('neighbourly_token');
      const res = await fetch(`${import.meta.env.VITE_API_URL}/auth/profile-photo`, {
        method: 'POST',
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message ?? 'Upload failed');
      await refreshUser();
      showToast('Profile photo updated!', 'success');
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : 'Upload failed', 'error');
    } finally {
      setUploadingPhoto(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  }

  return (
    <div className="min-h-screen bg-stone-50 pb-24 md:pb-0">
      {/* Profile header */}
      <div className="bg-white border-b border-stone-100">
        <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
          <div className="flex items-start gap-5">
            <div className="relative flex-shrink-0">
              <UserAvatar src={currentUser.profilePhoto || ''} name={currentUser.name} size="lg" verified={currentUser.verified} />
              <button onClick={() => fileInputRef.current?.click()} disabled={uploadingPhoto}
                className="absolute -bottom-1 -right-1 flex h-7 w-7 items-center justify-center rounded-full bg-brand-600 text-white shadow-soft transition-all hover:bg-brand-700 disabled:opacity-60" title="Change photo">
                {uploadingPhoto ? <Loader2 size={13} className="animate-spin" /> : <Camera size={13} />}
              </button>
              <input ref={fileInputRef} type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={handlePhotoChange} />
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-xl font-black text-stone-900">{currentUser.name}</h1>
                {currentUser.verified && (
                  <span className="flex items-center gap-1 rounded-full bg-brand-50 px-2.5 py-0.5 text-xs font-bold text-brand-700">
                    <Shield size={11} /> Verified
                  </span>
                )}
              </div>
              <p className="mt-0.5 text-sm text-stone-500">{currentUser.email}</p>
              {(currentUser.location?.locality || currentUser.neighborhood) && (
                <div className="mt-1 flex items-center gap-1 text-sm text-stone-500">
                  <MapPin size={13} className="text-brand-500" />
                  {currentUser.location?.locality || currentUser.neighborhood}
                </div>
              )}
              <div className="mt-3 flex gap-6">
                {stats.map(s => (
                  <div key={s.label} className="text-center">
                    <p className="text-xl font-black text-stone-900">{s.value}</p>
                    <p className="text-xs text-stone-400">{s.label}</p>
                  </div>
                ))}
              </div>
            </div>

            <button className="flex-shrink-0 rounded-xl border border-stone-200 p-2.5 text-stone-400 hover:bg-stone-50 transition-colors">
              <Settings size={18} />
            </button>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-3xl px-4 py-6 sm:px-6">
        {/* Tabs */}
        <div className="flex gap-1 overflow-x-auto scrollbar-hide rounded-2xl bg-white p-1 shadow-soft ring-1 ring-stone-100">
          {TABS.map(t => (
            <button key={t.key} onClick={() => setTab(t.key)}
              className={`flex flex-1 min-w-max items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-bold transition-all sm:text-sm ${
                tab === t.key ? 'bg-brand-700 text-white shadow-brand' : 'text-stone-500 hover:text-stone-800'
              }`}>
              <t.icon size={14} /> {t.label}
            </button>
          ))}
        </div>

        <div className="mt-5">
          {loading ? (
            <div className="flex justify-center py-12"><Loader2 size={28} className="animate-spin text-brand-500" /></div>
          ) : (
            <>
              {/* My Items */}
              {tab === 'items' && (
                myItems.length === 0
                  ? <EmptyState title="No items listed yet" description="Share something useful with your neighbourhood."
                      action={<Button to="/lend" size="sm"><Plus size={14} /> Lend an item</Button>} />
                  : <div className="grid gap-4 sm:grid-cols-2">
                      {myItems.map(item => (
                        <Link key={item.id} to={`/resource/${item.id}`}
                          className="flex items-center gap-3 rounded-2xl border border-stone-200 bg-white p-3 shadow-soft transition-all hover:border-brand-200">
                          <div className="h-14 w-14 flex-shrink-0 overflow-hidden rounded-xl bg-stone-100">
                            {item.images[0] ? <img src={item.images[0]} alt={item.title} className="h-full w-full object-cover" /> : <span className="flex h-full items-center justify-center text-2xl">📦</span>}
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

              {/* Borrowing */}
              {tab === 'borrowing' && (
                borrowing.length === 0
                  ? <EmptyState title="No borrowing history" description="Browse nearby items and make your first request."
                      action={<Button to="/explore" size="sm">Explore items</Button>} />
                  : <div className="space-y-3">
                      {borrowing.map(req => {
                        const item = req.itemId as unknown as ApiItem;
                        return (
                          <div key={req.id} className="flex items-center gap-3 rounded-2xl border border-stone-200 bg-white p-4 shadow-soft">
                            <div className="h-14 w-14 flex-shrink-0 overflow-hidden rounded-xl bg-stone-100">
                              {typeof item === 'object' && item.images?.[0]
                                ? <img src={item.images[0]} alt="" className="h-full w-full object-cover" />
                                : <span className="flex h-full items-center justify-center text-2xl">📦</span>}
                            </div>
                            <div className="flex-1 min-w-0">
                              {typeof item === 'object'
                                ? <Link to={`/resource/${item.id}`} className="font-bold text-stone-900 hover:text-brand-700 text-sm">{item.title}</Link>
                                : <p className="font-bold text-stone-900 text-sm">Item</p>}
                              <p className="text-xs text-stone-400">
                                {new Date(req.startDate).toLocaleDateString('en-IN')} — {new Date(req.endDate).toLocaleDateString('en-IN')}
                              </p>
                            </div>
                            <RequestStatusBadge status={req.status as 'Pending'} />
                          </div>
                        );
                      })}
                    </div>
              )}

              {/* Reviews */}
              {tab === 'reviews' && (
                reviews.length === 0
                  ? <EmptyState title="No reviews yet" description="Complete exchanges to earn reviews from neighbours." />
                  : <div className="space-y-4">
                      {reviews.map(r => (
                        <div key={r._id} className="rounded-2xl border border-stone-100 bg-white p-5 shadow-soft">
                          <div className="flex items-center gap-3">
                            <UserAvatar src={r.reviewerId.profilePhoto} name={r.reviewerId.name} size="sm" />
                            <div className="flex-1">
                              <p className="text-sm font-bold text-stone-900">{r.reviewerId.name}</p>
                              <p className="text-xs text-stone-400">{new Date(r.createdAt).toLocaleDateString('en-IN')}</p>
                            </div>
                            <Rating value={r.rating} size="sm" showValue />
                          </div>
                          {r.comment && <p className="mt-3 text-sm text-stone-600 leading-relaxed">{r.comment}</p>}
                        </div>
                      ))}
                    </div>
              )}

              {/* Saved */}
              {tab === 'saved' && (
                savedApiItems.length === 0
                  ? <EmptyState title="No saved items" description="Tap the heart on any item to save it for later."
                      action={<Button to="/explore" size="sm">Explore items</Button>} />
                  : <div className="grid gap-4 sm:grid-cols-2">
                      {savedApiItems.map(item => (
                        <Link key={item.id} to={`/resource/${item.id}`}
                          className="flex items-center gap-3 rounded-2xl border border-stone-200 bg-white p-3 shadow-soft transition-all hover:border-brand-200">
                          <div className="h-14 w-14 flex-shrink-0 overflow-hidden rounded-xl bg-stone-100">
                            {item.images[0] ? <img src={item.images[0]} alt={item.title} className="h-full w-full object-cover" /> : <span className="flex h-full items-center justify-center text-2xl">📦</span>}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-bold text-stone-900 truncate">{item.title}</p>
                            <p className="text-xs text-stone-400">{item.category}</p>
                          </div>
                          <button
                            onClick={e => { e.preventDefault(); toggleSave(item.id); }}
                            className="text-red-400 hover:text-red-600 flex-shrink-0"
                            title="Remove from saved"
                          >✕</button>
                        </Link>
                      ))}
                    </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
