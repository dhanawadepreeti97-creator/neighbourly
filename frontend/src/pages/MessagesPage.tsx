import { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Send, ArrowLeft, Loader2, MessageSquare } from 'lucide-react';
import { UserAvatar } from '@/components/ui/UserAvatar';
import { useApp } from '@/context/AppContext';
import { api } from '@/services/api';
import { connectSocket } from '@/services/socket';
import type { ApiConversation, ApiMessage } from '@/types';

export function MessagesPage() {
  const { id } = useParams<{ id: string }>();
  const { currentUser } = useApp();

  const [convo, setConvo]       = useState<ApiConversation | null>(null);
  const [messages, setMessages] = useState<ApiMessage[]>([]);
  const [text, setText]         = useState('');
  const [sending, setSending]   = useState(false);
  const [loading, setLoading]   = useState(true);
  const [error, setError]       = useState('');
  const bottomRef               = useRef<HTMLDivElement>(null);

  const scrollToBottom = useCallback(() => {
    setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: 'smooth' }), 50);
  }, []);

  // Load messages from API
  const loadMessages = useCallback(async () => {
    if (!id) return;
    try {
      const res = await api.get<{ success: boolean; messages: ApiMessage[] }>(
        `/chat/conversations/${id}/messages`,
      );
      setMessages(res.messages);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Failed to load messages');
    }
  }, [id]);

  // Initial load — conversation metadata + messages
  useEffect(() => {
    if (!id) return;
    setLoading(true);
    setError('');

    Promise.all([
      api.get<{ success: boolean; conversations: ApiConversation[] }>('/chat/conversations'),
      loadMessages(),
    ])
      .then(([convRes]) => {
        const found = convRes.conversations.find(c => c._id === id);
        setConvo(found ?? null);
      })
      .catch(e => setError(e instanceof Error ? e.message : 'Failed to load conversation'))
      .finally(() => setLoading(false));
  }, [id, loadMessages]);

  // Scroll to bottom after messages load
  useEffect(() => {
    if (messages.length > 0) scrollToBottom();
  }, [messages, scrollToBottom]);

  // Real-time socket listener — set up once per conversation id
  useEffect(() => {
    if (!id) return;

    const socket = connectSocket();

    // Named handler so we can properly remove it
    const handleNewMessage = (data: { conversationId: string; message: ApiMessage }) => {
      if (data.conversationId !== id) return;
      setMessages(prev => {
        // Avoid duplicate messages (e.g. optimistic + real-time)
        if (prev.some(m => m._id === data.message._id)) return prev;
        return [...prev, data.message];
      });
      scrollToBottom();
    };

    socket.on('new_message', handleNewMessage);

    return () => {
      socket.off('new_message', handleNewMessage);
    };
  }, [id, scrollToBottom]);

  const sendMsg = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim() || !id || sending) return;
    const outgoing = text.trim();
    setText('');
    setSending(true);
    try {
      await api.post<{ success: boolean; message: ApiMessage }>(
        `/chat/conversations/${id}/messages`,
        { text: outgoing },
      );
      // Reload messages to get the persisted version (including _id)
      await loadMessages();
      scrollToBottom();
    } catch (e: unknown) {
      setText(outgoing); // restore on failure
      setError(e instanceof Error ? e.message : 'Failed to send message');
    } finally {
      setSending(false);
    }
  };

  const otherUser = convo?.participants?.find(p => p.id !== currentUser?.id);

  // ── Loading ──────────────────────────────────────────────────────────────
  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 size={28} className="animate-spin text-brand-500" />
      </div>
    );
  }

  // ── Error / conversation not found ───────────────────────────────────────
  if (error && !convo) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 px-6 text-center">
        <MessageSquare size={40} className="text-stone-300" />
        <p className="text-stone-500">{error || 'Conversation not found.'}</p>
        <Link to="/conversations" className="text-sm font-semibold text-brand-600 hover:text-brand-700">
          ← Back to messages
        </Link>
      </div>
    );
  }

  // ── Chat UI ───────────────────────────────────────────────────────────────
  return (
    <div className="flex h-[calc(100vh-64px)] flex-col bg-white">
      {/* Header */}
      <div className="flex items-center gap-3 border-b border-stone-100 bg-white px-4 py-3 shadow-soft">
        <Link to="/conversations" className="text-stone-500 hover:text-stone-800 transition-colors">
          <ArrowLeft size={20} />
        </Link>
        {otherUser ? (
          <>
            <UserAvatar src={otherUser.profilePhoto} name={otherUser.name} size="sm" />
            <div>
              <p className="font-bold text-stone-900 text-sm">{otherUser.name}</p>
              {convo?.itemId && typeof convo.itemId === 'object' && (
                <p className="text-xs text-stone-400">About: {convo.itemId.title}</p>
              )}
            </div>
          </>
        ) : (
          <p className="font-bold text-stone-900 text-sm">Conversation</p>
        )}
      </div>

      {/* Messages list */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3">
        {messages.length === 0 && (
          <div className="flex h-full flex-col items-center justify-center text-center text-stone-400 gap-2 pt-10">
            <MessageSquare size={32} />
            <p className="text-sm">No messages yet. Say hello! 👋</p>
          </div>
        )}
        {messages.map(msg => {
          const isMine = msg.senderId === currentUser?.id;
          return (
            <div key={msg._id} className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[75%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                isMine
                  ? 'rounded-br-sm bg-brand-700 text-white'
                  : 'rounded-bl-sm bg-stone-100 text-stone-800'
              }`}>
                <p>{msg.text}</p>
                <p className={`mt-1 text-[10px] text-right ${isMine ? 'text-brand-200' : 'text-stone-400'}`}>
                  {new Date(msg.createdAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                </p>
              </div>
            </div>
          );
        })}
        <div ref={bottomRef} />
      </div>

      {/* Inline send error */}
      {error && convo && (
        <div className="px-4 pb-1 text-xs text-red-500">{error}</div>
      )}

      {/* Input */}
      <form onSubmit={sendMsg} className="border-t border-stone-100 bg-white px-4 py-3 flex gap-2">
        <input
          type="text"
          value={text}
          onChange={e => setText(e.target.value)}
          placeholder="Type a message…"
          className="flex-1 rounded-xl border border-stone-200 bg-stone-50 px-4 py-2.5 text-sm focus:border-brand-400 focus:bg-white focus:ring-2 focus:ring-brand-100 outline-none"
        />
        <button
          type="submit"
          disabled={!text.trim() || sending}
          className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-700 text-white shadow-brand transition-colors hover:bg-brand-800 disabled:opacity-50"
        >
          {sending ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}
        </button>
      </form>
    </div>
  );
}
