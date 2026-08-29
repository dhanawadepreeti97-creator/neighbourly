import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle, XCircle, RotateCcw, Package, Inbox, Loader2, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { UserAvatar } from '@/components/ui/UserAvatar';
import { EmptyState } from '@/components/ui/EmptyState';
import { useApp } from '@/context/AppContext';
import { api } from '@/services/api';
import type { ApiRequest, ApiItem, ApiUser } from '@/types';

function StatusBadge({ status }: { status: string }) {
  const MAP: Record<string, string> = {
    PENDING:   'bg-amber-50 text-amber-700 ring-amber-200',
    ACCEPTED:  'bg-blue-50 text-blue-700 ring-blue-200',
    DECLINED:  'bg-red-50 text-red-600 ring-red-200',
    CANCELLED: 'bg-stone-100 text-stone-500 ring-stone-200',
    COMPLETED: 'bg-brand-50 text-brand-700 ring-brand-200',
  };
  return (
    <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ring-1 ${MAP[status] ?? 'bg-stone-100 text-stone-500 ring-stone-200'}`}>
      {status.charAt(0) + status.slice(1).toLowerCase()}
    </span>
  );
}

function ItemThumb({ item }: { item: string | ApiItem }) {
  if (typeof item === 'string') return null;
  return (
    <div className="flex items-center gap-3">
      <div className="h-12 w-12 flex-shrink-0 overflow-hidden rounded-xl bg-stone-100">
        {item.images?.[0]
          ? <img src={item.images[0]} alt={item.title} className="h-full w-full object-cover" />
          : <span className="flex h-full items-center justify-center text-2xl">📦</span>}
      </div>
      <div>
        <Link to={`/resource/${item.id}`} className="text-sm font-bold text-stone-900 hover:text-brand-700">
          {item.title}
        </Link>
        <p className="text-xs text-stone-400">{item.category}</p>
      </div>
    </div>
  );
}

export function RequestsPage() {
  const { showToast } = useApp();
  const [tab, setTab] = useState<'sent' | 'received'>('sent');
  const [sent, setSent]         = useState<ApiRequest[]>([]);
  const [received, setReceived] = useState<ApiRequest[]>([]);
  const [loading, setLoading]   = useState(true);
  const [acting, setActing]     = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [s, r] = await Promise.all([
        api.get<{ success: boolean; requests: ApiRequest[] }>('/requests/sent'),
        api.get<{ success: boolean; requests: ApiRequest[] }>('/requests/received'),
      ]);
      setSent(s.requests);
      setReceived(r.requests);
    } catch { showToast('Failed to load requests', 'error'); }
    finally { setLoading(false); }
  }, [showToast]);

  useEffect(() => { load(); }, [load]);

  async function act(id: string, action: 'accept' | 'decline' | 'cancel' | 'return') {
    setActing(id);
    try {
      await api.patch(`/requests/${id}/${action}`, {});
      showToast(
        action === 'accept' ? 'Request accepted!' :
        action === 'return' ? 'Item marked as returned!' : 'Done',
        'success',
      );
      await load();
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : 'Action failed', 'error');
    } finally { setActing(null); }
  }

  const TABS = [
    { key: 'sent',     label: 'Sent',     icon: Package, count: sent.length },
    { key: 'received', label: 'Incoming', icon: Inbox,   count: received.filter(r => r.status === 'PENDING').length },
  ];

  const list = tab === 'sent' ? sent : received;

  return (
    <div className="min-h-screen bg-stone-50 pb-24 md:pb-0">
      <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
        <h1 className="text-3xl font-black text-stone-900">Requests</h1>
        <p className="mt-1 text-stone-500">Manage your borrowing and lending activity.</p>

        {/* Tabs */}
        <div className="mt-6 flex gap-1 rounded-2xl bg-white p-1 shadow-soft ring-1 ring-stone-100">
          {TABS.map(t => (
            <button key={t.key} onClick={() => setTab(t.key as 'sent' | 'received')}
              className={`flex flex-1 items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-bold transition-all ${
                tab === t.key ? 'bg-brand-700 text-white shadow-brand' : 'text-stone-500 hover:text-stone-800'
              }`}>
              <t.icon size={16} /> {t.label}
              {t.count > 0 && (
                <span className={`rounded-full px-2 py-0.5 text-xs ${tab === t.key ? 'bg-white/20' : 'bg-stone-100'}`}>
                  {t.count}
                </span>
              )}
            </button>
          ))}
        </div>

        <div className="mt-6">
          {loading ? (
            <div className="flex justify-center py-16">
              <Loader2 size={28} className="animate-spin text-brand-500" />
            </div>
          ) : list.length === 0 ? (
            <EmptyState
              title={tab === 'sent' ? 'No requests sent' : 'No incoming requests'}
              description={tab === 'sent' ? 'Browse nearby items and send your first request.' : 'List an item and neighbours will request to borrow it.'}
              action={tab === 'sent'
                ? <Button to="/explore" size="sm">Explore items <ArrowRight size={14}/></Button>
                : <Button to="/lend" size="sm">Lend an item</Button>} />
          ) : (
            <div className="space-y-4">
              {list.map(req => {
                const otherUser = tab === 'sent'
                  ? (req.ownerId    as unknown as ApiUser)
                  : (req.borrowerId as unknown as ApiUser);
                const isActing = acting === req.id;
                return (
                  <div key={req.id} className="rounded-2xl border border-stone-200 bg-white p-4 shadow-soft">
                    <div className="flex items-start gap-3">
                      {typeof req.itemId !== 'string' && (
                        <div className="flex-1 min-w-0">
                          <ItemThumb item={req.itemId} />
                        </div>
                      )}
                      <StatusBadge status={req.status} />
                    </div>

                    <div className="mt-3 flex items-center gap-2">
                      {otherUser && typeof otherUser === 'object' && (
                        <>
                          <UserAvatar src={otherUser.profilePhoto} name={otherUser.name} size="sm" verified={otherUser.verified} />
                          <p className="text-sm text-stone-600">
                            {tab === 'sent' ? 'Owner: ' : 'From: '}
                            <span className="font-semibold text-stone-900">{otherUser.name}</span>
                          </p>
                        </>
                      )}
                    </div>

                    <div className="mt-2 flex gap-4 text-xs text-stone-400">
                      <span>📅 {new Date(req.startDate).toLocaleDateString('en-IN')} — {new Date(req.endDate).toLocaleDateString('en-IN')}</span>
                    </div>

                    {req.message && (
                      <p className="mt-2 rounded-lg bg-stone-50 px-3 py-2 text-xs text-stone-500 italic">"{req.message}"</p>
                    )}
                    {req.declineReason && (
                      <p className="mt-1 text-xs text-red-500">Reason: {req.declineReason}</p>
                    )}

                    {/* Actions */}
                    {tab === 'received' && req.status === 'PENDING' && (
                      <div className="mt-3 flex gap-2">
                        <Button size="sm" onClick={() => act(req.id, 'accept')} loading={isActing}>
                          <CheckCircle size={14} /> Accept
                        </Button>
                        <Button size="sm" variant="outline" onClick={() => act(req.id, 'decline')} loading={isActing}>
                          <XCircle size={14} /> Decline
                        </Button>
                      </div>
                    )}
                    {tab === 'received' && req.status === 'ACCEPTED' && (
                      <div className="mt-3">
                        <p className="text-xs text-stone-500 mb-1">Waiting for borrower to return…</p>
                      </div>
                    )}
                    {tab === 'sent' && req.status === 'PENDING' && (
                      <Button size="sm" variant="ghost" className="mt-3 text-red-500 hover:bg-red-50"
                        onClick={() => act(req.id, 'cancel')} loading={isActing}>
                        Cancel request
                      </Button>
                    )}
                    {tab === 'sent' && req.status === 'ACCEPTED' && (
                      <Button size="sm" variant="secondary" className="mt-3"
                        onClick={() => act(req.id, 'return')} loading={isActing}>
                        <RotateCcw size={14} /> Mark as returned
                      </Button>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
