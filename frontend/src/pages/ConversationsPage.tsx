import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { MessageSquare, Loader2 } from 'lucide-react';
import { UserAvatar } from '@/components/ui/UserAvatar';
import { EmptyState } from '@/components/ui/EmptyState';
import { Button } from '@/components/ui/Button';
import { useApp } from '@/context/AppContext';
import { api } from '@/services/api';
import type { ApiConversation } from '@/types';

export function ConversationsPage() {
  const { currentUser } = useApp();
  const [convos, setConvos]   = useState<ApiConversation[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get<{ success: boolean; conversations: ApiConversation[] }>('/chat/conversations')
      .then(res => setConvos(res.conversations))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 size={28} className="animate-spin text-brand-500" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-stone-50 pb-24 md:pb-0">
      <div className="mx-auto max-w-2xl px-4 py-8 sm:px-6">
        <h1 className="text-2xl font-black text-stone-900">Messages</h1>

        {convos.length === 0 ? (
          <EmptyState icon={<MessageSquare size={32} />}
            title="No conversations yet"
            description="Chat with a neighbour by opening an item and clicking the message icon."
            action={<Button to="/explore" size="sm">Explore items</Button>} />
        ) : (
          <div className="mt-6 space-y-2">
            {convos.map(c => {
              const other = c.participants?.find(p => p.id !== currentUser?.id);
              return (
                <Link key={c._id} to={`/messages/${c._id}`}
                  className="flex items-center gap-3 rounded-2xl border border-stone-200 bg-white p-4 shadow-soft transition-all hover:border-brand-200 hover:shadow-card-hover">
                  {other && <UserAvatar src={other.profilePhoto} name={other.name} size="md" />}
                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-stone-900">{other?.name ?? 'Unknown'}</p>
                    {c.itemId && typeof c.itemId === 'object' && (
                      <p className="text-xs text-stone-400">About: {c.itemId.title}</p>
                    )}
                    <p className="mt-0.5 text-xs text-stone-500 truncate">{c.lastMessage || 'No messages yet'}</p>
                  </div>
                  {c.unreadCount > 0 && (
                    <span className="flex h-5 w-5 items-center justify-center rounded-full bg-brand-600 text-[10px] font-bold text-white">
                      {c.unreadCount}
                    </span>
                  )}
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
