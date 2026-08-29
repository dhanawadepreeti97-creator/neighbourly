import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  MapPin, Heart, Share2, Star, Shield, ChevronLeft,
  Calendar, Tag, CheckCircle, Loader2, MessageSquare, Trash2,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { UserAvatar } from '@/components/ui/UserAvatar';
import { EmptyState } from '@/components/ui/EmptyState';
import { Input, Textarea } from '@/components/ui/Input';
import { useApp } from '@/context/AppContext';
import { api } from '@/services/api';
import type { ApiItem } from '@/types';

const COND_COLOR: Record<string, string> = {
  'Like New': 'bg-green-50 text-green-700',
  'Good':     'bg-blue-50 text-blue-700',
  'Fair':     'bg-amber-50 text-amber-700',
};

function formatDist(m: number) {
  return m < 1000 ? `${m}m away` : `${(m/1000).toFixed(1)}km away`;
}

export function ResourceDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { isAuthenticated, currentUser, isSaved, toggleSave, showToast } = useApp();

  const [item, setItem]         = useState<ApiItem | null>(null);
  const [loading, setLoading]   = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [activeImg, setActiveImg] = useState(0);
  const [modalOpen, setModalOpen] = useState(false);
  const [deleting, setDeleting]   = useState(false);
  const [requestForm, setRequestForm] = useState({ startDate: '', endDate: '', message: '' });
  const [submitting, setSubmitting]   = useState(false);

  useEffect(() => {
    if (!id) return;
    api.get<{ success: boolean; item: ApiItem }>(`/items/${id}`)
      .then(res => setItem(res.item))
      .catch(() => setNotFound(true))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <Loader2 size={32} className="animate-spin text-brand-500" />
      </div>
    );
  }

  if (notFound || !item) {
    return (
      <div className="py-20">
        <EmptyState title="Item not found" description="This item may have been removed."
          action={<Button to="/explore" variant="outline">Back to Explore</Button>} />
      </div>
    );
  }

  const isOwner    = isAuthenticated && currentUser?.id === item.ownerId;
  const isBorrower = isAuthenticated && currentUser?.id === item.currentBorrowerId;
  const saved = id ? isSaved(id) : false;

  const handleRequest = async () => {
    if (!requestForm.startDate || !requestForm.endDate) {
      showToast('Please select start and end dates', 'error'); return;
    }
    setSubmitting(true);
    try {
      await api.post('/requests', {
        itemId: item.id,
        startDate: requestForm.startDate,
        endDate:   requestForm.endDate,
        message:   requestForm.message,
      });
      showToast('Request sent!', 'success');
      setModalOpen(false);
      // Refresh item to show updated status
      const res = await api.get<{ success: boolean; item: ApiItem }>(`/items/${id}`);
      setItem(res.item);
      navigate('/requests');
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : 'Request failed', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm('Delete this item?')) return;
    setDeleting(true);
    try {
      await api.delete(`/items/${id}`);
      showToast('Item deleted', 'success');
      navigate('/profile');
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : 'Delete failed', 'error');
    } finally {
      setDeleting(false);
    }
  };

  const handleChat = async () => {
    if (!isAuthenticated) { navigate('/login'); return; }
    try {
      const res = await api.post<{ success: boolean; conversation: { _id: string } }>(
        '/chat/conversations',
        { otherUserId: item.ownerId, itemId: item.id },
      );
      navigate(`/messages/${res.conversation._id}`);
    } catch {
      showToast('Could not start conversation', 'error');
    }
  };

  return (
    <div className="min-h-screen bg-white pb-24 md:pb-0">
      {/* Breadcrumb */}
      <div className="border-b border-stone-100 bg-white py-3">
        <div className="mx-auto max-w-5xl px-4 sm:px-6">
          <button onClick={() => navigate(-1)}
            className="inline-flex items-center gap-1.5 text-sm text-stone-500 hover:text-stone-800">
            <ChevronLeft size={16} /> Back
          </button>
        </div>
      </div>

      <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-2">
          {/* Images */}
          <div className="space-y-3">
            <div className="relative overflow-hidden rounded-3xl bg-stone-100 shadow-soft">
              {item.images[activeImg]
                ? <img src={item.images[activeImg]} alt={item.title}
                    className="aspect-[4/3] w-full object-cover" />
                : <div className="flex aspect-[4/3] items-center justify-center text-stone-300 text-8xl">📦</div>}
              <span className={`absolute left-3 top-3 rounded-full px-3 py-1 text-xs font-bold ${
                item.status === 'AVAILABLE' ? 'bg-brand-600/90 text-white' :
                item.status === 'BORROWED'  ? 'bg-stone-700/80 text-white' : 'bg-amber-500/90 text-white'
              }`}>{item.status}</span>
            </div>
            {item.images.length > 1 && (
              <div className="flex gap-2 overflow-x-auto scrollbar-hide">
                {item.images.map((img, i) => (
                  <button key={i} onClick={() => setActiveImg(i)}
                    className={`flex-shrink-0 overflow-hidden rounded-xl transition-all ${activeImg === i ? 'ring-2 ring-brand-500 ring-offset-1' : 'opacity-70 hover:opacity-100'}`}>
                    <img src={img} alt="" className="h-16 w-20 object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Details */}
          <div className="flex flex-col">
            <div className="flex items-start gap-2">
              <span className="rounded-full bg-brand-50 px-3 py-1 text-xs font-bold text-brand-700">{item.category}</span>
              <span className={`rounded-full px-3 py-1 text-xs font-bold ${COND_COLOR[item.condition] ?? 'bg-stone-100 text-stone-600'}`}>{item.condition}</span>
            </div>
            <h1 className="mt-3 text-2xl font-black text-stone-900 sm:text-3xl">{item.title}</h1>

            <div className="mt-2 flex flex-wrap items-center gap-3 text-sm text-stone-500">
              {item.location.locality && (
                <span className="flex items-center gap-1 text-brand-600"><MapPin size={13} />{item.location.locality}</span>
              )}
              {item.distanceMeters != null && (
                <span className="text-stone-400">{formatDist(item.distanceMeters)}</span>
              )}
            </div>

            {/* Price box */}
            <div className="mt-5 rounded-2xl bg-brand-50 px-5 py-4 ring-1 ring-brand-100">
              <div className="flex items-center justify-between">
                <p className="text-xl font-black text-brand-700">
                  {item.pricePerDay ? `₹${item.pricePerDay}/day` : 'Free to borrow'}
                </p>
                {item.status === 'AVAILABLE' && (
                  <span className="flex items-center gap-1 text-xs font-semibold text-brand-600">
                    <CheckCircle size={14} /> Available
                  </span>
                )}
              </div>
              {item.lendingDurationDays && (
                <p className="mt-1 text-xs text-brand-500">Max {item.lendingDurationDays} days</p>
              )}
            </div>

            {/* Status messages */}
            {item.status === 'BORROWED' && isBorrower && item.expectedReturnDate && (
              <div className="mt-3 rounded-xl bg-blue-50 px-4 py-3 text-sm text-blue-800 ring-1 ring-blue-200">
                📦 You're borrowing this item. Return by{' '}
                <strong>{new Date(item.expectedReturnDate).toLocaleDateString('en-IN')}</strong>
              </div>
            )}
            {item.status === 'BORROWED' && isOwner && item.expectedReturnDate && (
              <div className="mt-3 rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-800 ring-1 ring-amber-200">
                🔄 Currently borrowed. Expected return:{' '}
                <strong>{new Date(item.expectedReturnDate).toLocaleDateString('en-IN')}</strong>
              </div>
            )}
            {item.status === 'BORROWED' && !isOwner && !isBorrower && (
              <div className="mt-3 rounded-xl bg-stone-100 px-4 py-3 text-sm text-stone-600">
                This item is currently borrowed and unavailable.
                {item.expectedReturnDate && <> Available after{' '}
                  <strong>{new Date(item.expectedReturnDate).toLocaleDateString('en-IN')}</strong>.</>}
              </div>
            )}

            {/* CTAs */}
            <div className="mt-4 flex gap-2">
              {/* Visitor / borrower can request */}
              {!isOwner && item.status === 'AVAILABLE' && (
                <Button size="lg" fullWidth
                  onClick={() => isAuthenticated ? setModalOpen(true) : navigate('/login')}>
                  Request to borrow
                </Button>
              )}
              {!isOwner && item.status !== 'AVAILABLE' && item.status !== 'BORROWED' && (
                <Button size="lg" fullWidth disabled className="opacity-60">
                  Not available
                </Button>
              )}
              {!isOwner && item.status === 'REQUESTED' && (
                <Button size="lg" fullWidth disabled className="opacity-60">
                  Already requested
                </Button>
              )}

              {/* Owner controls */}
              {isOwner && (
                <>
                  <Link to={`/requests`}
                    className="flex-1 rounded-xl bg-brand-50 py-3 text-center text-sm font-bold text-brand-700 hover:bg-brand-100 transition-colors">
                    Manage Requests
                  </Link>
                  <button onClick={handleDelete} disabled={deleting}
                    className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-2xl border border-red-200 bg-red-50 text-red-500 hover:bg-red-100 transition-colors">
                    {deleting ? <Loader2 size={16} className="animate-spin" /> : <Trash2 size={16} />}
                  </button>
                </>
              )}

              {/* Chat button (non-owners) */}
              {!isOwner && isAuthenticated && (
                <button onClick={handleChat}
                  className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-2xl border border-stone-200 bg-white hover:border-brand-200 hover:bg-brand-50 transition-colors">
                  <MessageSquare size={18} className="text-stone-500" />
                </button>
              )}

              {/* Save */}
              <button onClick={() => { if (id) toggleSave(id); }}
                className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-2xl border border-stone-200 bg-white hover:border-stone-300 transition-colors">
                <Heart size={18} className={saved ? 'fill-red-500 text-red-500' : 'text-stone-400'} />
              </button>
              <button onClick={() => navigator.share?.({ title: item.title, url: window.location.href })}
                className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-2xl border border-stone-200 bg-white hover:border-stone-300 transition-colors">
                <Share2 size={18} className="text-stone-400" />
              </button>
            </div>

            {/* Description */}
            <div className="mt-6">
              <h2 className="text-sm font-bold text-stone-800">About this item</h2>
              <p className="mt-2 text-sm leading-relaxed text-stone-600">{item.description}</p>
            </div>

            {/* Tags */}
            {item.tags.length > 0 && (
              <div className="mt-4 flex flex-wrap gap-2">
                {item.tags.map(t => (
                  <span key={t} className="flex items-center gap-1 rounded-full bg-stone-100 px-3 py-1 text-xs font-medium text-stone-600">
                    <Tag size={10} /> {t}
                  </span>
                ))}
              </div>
            )}

            {/* Owner */}
            {item.owner && (
              <div className="mt-6 flex items-center gap-3 rounded-2xl border border-stone-200 bg-stone-50 p-4">
                <UserAvatar src={item.owner.profilePhoto} name={item.owner.name} size="lg" verified={item.owner.verified} />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5">
                    <p className="font-bold text-stone-900">{item.owner.name}</p>
                    {item.owner.verified && <Shield size={13} className="text-brand-600" />}
                  </div>
                  <p className="text-xs text-stone-400">{item.owner.neighborhood}</p>
                  <div className="mt-1 flex items-center gap-3 text-xs text-stone-500">
                    <span className="flex items-center gap-1"><Star size={11} className="fill-warm-400 text-warm-400" />{item.owner.rating.toFixed(1)}</span>
                    <span>{item.owner.itemsShared} items shared</span>
                    <span>{item.owner.successfulExchanges} exchanges</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Request modal */}
      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={`Borrow "${item.title}"`} size="md">
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <Input label="Start date" type="date"
              value={requestForm.startDate}
              onChange={e => setRequestForm(f => ({ ...f, startDate: e.target.value }))}
              icon={<Calendar size={15} />} />
            <Input label="Return date" type="date"
              value={requestForm.endDate}
              onChange={e => setRequestForm(f => ({ ...f, endDate: e.target.value }))}
              icon={<Calendar size={15} />} />
          </div>
          <Textarea label="Message (optional)" rows={3}
            placeholder="Hi! I'd like to borrow this for..."
            value={requestForm.message}
            onChange={e => setRequestForm(f => ({ ...f, message: e.target.value }))} />
          <div className="flex gap-2 pt-1">
            <Button onClick={handleRequest} loading={submitting} fullWidth>Send request</Button>
            <Button onClick={() => setModalOpen(false)} variant="ghost" size="md">Cancel</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
