import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, BellOff, Wrench, CheckCircle2, MessageSquare, Star, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { api } from '@/services/api';
import type { ApiNotification, NotifType } from '@/types';

const ICONS: Record<NotifType, React.ComponentType<{ size?: number; className?: string }>> = {
  REQUEST_RECEIVED: Wrench,
  REQUEST_ACCEPTED: CheckCircle2,
  REQUEST_DECLINED: BellOff,
  ITEM_RETURNED:    RotateCcw,
  NEW_MESSAGE:      MessageSquare,
  ITEM_AVAILABLE:   Star,
};

const BG: Record<NotifType, string> = {
  REQUEST_RECEIVED: 'bg-amber-50 text-amber-600',
  REQUEST_ACCEPTED: 'bg-brand-50 text-brand-600',
  REQUEST_DECLINED: 'bg-red-50 text-red-500',
  ITEM_RETURNED:    'bg-teal-50 text-teal-600',
  NEW_MESSAGE:      'bg-blue-50 text-blue-600',
  ITEM_AVAILABLE:   'bg-warm-50 text-warm-600',
};

function timeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const m = Math.floor(diff / 60000);
  if (m < 1) return 'just now';
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  return `${Math.floor(h / 24)}d ago`;
}

export function NotificationsPage() {
  const navigate = useNavigate();
  const [notifs, setNotifs]     = useState<ApiNotification[]>([]);
  const [unread, setUnread]     = useState(0);
  const [loading, setLoading]   = useState(true);

  const load = useCallback(async () => {
    try {
      const res = await api.get<{ success: boolean; notifications: ApiNotification[]; unreadCount: number }>(
        '/notifications',
      );
      setNotifs(res.notifications);
      setUnread(res.unreadCount);
    } catch { /* ignore */ }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { load(); }, [load]);

  const markRead = async (n: ApiNotification) => {
    if (!n.read) {
      await api.patch(`/notifications/${n._id}/read`, {}).catch(() => {});
      setNotifs(prev => prev.map(x => x._id === n._id ? { ...x, read: true } : x));
      setUnread(u => Math.max(0, u - 1));
    }
    if (n.link) navigate(n.link);
  };

  const markAllRead = async () => {
    await api.patch('/notifications/read-all', {}).catch(() => {});
    setNotifs(prev => prev.map(x => ({ ...x, read: true })));
    setUnread(0);
  };

  return (
    <div className="min-h-screen bg-stone-50 pb-24 md:pb-0">
      <div className="mx-auto max-w-2xl px-4 py-8 sm:px-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-black text-stone-900">Notifications</h1>
            {unread > 0 && <p className="mt-0.5 text-sm text-stone-500">{unread} unread</p>}
          </div>
          {unread > 0 && (
            <Button onClick={markAllRead} variant="ghost" size="sm">Mark all read</Button>
          )}
        </div>

        <div className="mt-6">
          {loading ? (
            <div className="space-y-3 animate-pulse">
              {[1,2,3].map(i => <div key={i} className="h-16 rounded-2xl bg-stone-200" />)}
            </div>
          ) : notifs.length === 0 ? (
            <EmptyState icon={<Bell size={32} />} title="All quiet" description="You'll see borrow requests, messages and updates here." />
          ) : (
            <div className="space-y-2">
              {notifs.map(n => {
                const Icon = ICONS[n.type] ?? Bell;
                const bg   = BG[n.type] ?? 'bg-stone-50 text-stone-500';
                return (
                  <button key={n._id} onClick={() => markRead(n)}
                    className={`flex w-full items-start gap-4 rounded-2xl border p-4 text-left transition-all hover:shadow-soft ${
                      !n.read ? 'border-brand-200 bg-white shadow-soft' : 'border-stone-100 bg-white opacity-70 hover:opacity-100'
                    }`}>
                    <div className={`flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-2xl ${bg}`}>
                      <Icon size={18} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-sm font-bold text-stone-900">{n.title}</p>
                        {!n.read && <span className="mt-1 h-2 w-2 flex-shrink-0 rounded-full bg-brand-500" />}
                      </div>
                      <p className="mt-0.5 text-xs text-stone-500">{n.body}</p>
                      <p className="mt-1 text-[10px] text-stone-400">{timeAgo(n.createdAt)}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
