import React, { useEffect, useState, useMemo, useCallback } from 'react';
import { MessageSquare, Send } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../components/ui/ToastContainer';
import { getMyMessages, sendMessage, markThreadRead } from '../../services/messageService';
import { formatDateTime, getFriendlyError } from '../../utils/formatters';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Spinner } from '../../components/ui/Spinner';
import { EmptyState } from '../../components/ui/EmptyState';
import { Badge } from '../../components/ui/Badge';

export function MessagesPage() {
  const { user } = useAuth();
  const { pushToast } = useToast();
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedPeerId, setSelectedPeerId] = useState(null);
  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);

  const loadMessages = useCallback(async () => {
    setLoading(true);
    try {
      const rows = await getMyMessages();
      setMessages(rows);
    } catch (err) {
      pushToast('error', 'Failed to load messages', getFriendlyError(err));
    } finally {
      setLoading(false);
    }
  }, [pushToast]);

  useEffect(() => {
    loadMessages();
  }, [loadMessages]);

  const threads = useMemo(() => {
    const map = new Map();
    messages.forEach((m) => {
      const isMine = m.sender_id === user?.id;
      const peerId = isMine ? m.recipient_id : m.sender_id;
      const peerName = isMine ? m.recipient_name : m.sender_name;
      const peerRole = isMine ? m.recipient_role : m.sender_role;
      const existing = map.get(peerId) || { peerId, peerName, peerRole, last: m, unread: 0, items: [] };
      existing.items.push(m);
      existing.last = m;
      if (!isMine && !m.is_read) existing.unread += 1;
      map.set(peerId, existing);
    });
    return Array.from(map.values()).sort(
      (a, b) => new Date(b.last.created_at).getTime() - new Date(a.last.created_at).getTime()
    );
  }, [messages, user?.id]);

  const activeThread = threads.find((t) => t.peerId === selectedPeerId) || threads[0] || null;

  useEffect(() => {
    if (activeThread?.unread > 0 && user?.id) {
      markThreadRead(activeThread.peerId, user.id).catch(() => {});
    }
  }, [activeThread?.peerId, activeThread?.unread, user?.id]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!draft.trim() || !activeThread) return;
    setSending(true);
    try {
      await sendMessage({ senderId: user.id, recipientId: activeThread.peerId, body: draft });
      setDraft('');
      await loadMessages();
    } catch (err) {
      pushToast('error', 'Message not sent', getFriendlyError(err));
    } finally {
      setSending(false);
    }
  };

  if (loading) return <Spinner fullPage label="Loading conversations..." />;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#E86A2C] mb-1.5">
          Secure Direct Inbox
        </p>
        <h1 className="text-3xl font-bold text-white">Messages</h1>
      </div>

      {threads.length === 0 ? (
        <EmptyState
          icon={MessageSquare}
          title="No conversations yet"
          description="Direct messages between athletes, coaches, and scouts will appear here."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 min-h-[480px]">
          <Card className="p-3 space-y-2 overflow-y-auto">
            {threads.map((t) => (
              <button
                key={t.peerId}
                type="button"
                onClick={() => setSelectedPeerId(t.peerId)}
                className={`w-full text-left p-3.5 rounded-2xl transition-all cursor-pointer ${
                  activeThread?.peerId === t.peerId
                    ? 'bg-white/[0.12] border border-[#E86A2C]/50'
                    : 'bg-white/[0.03] hover:bg-white/[0.08] border border-transparent'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-white text-sm truncate">{t.peerName}</span>
                  {t.unread > 0 && (
                    <span className="px-1.5 py-0.5 rounded-full bg-[#E86A2C] text-white text-[10px] font-bold">
                      {t.unread}
                    </span>
                  )}
                </div>
                <div className="flex items-center justify-between gap-2 mt-1">
                  <Badge tone="slate" className="capitalize">{t.peerRole}</Badge>
                  <span className="text-[11px] text-white/45 truncate">{t.last.body}</span>
                </div>
              </button>
            ))}
          </Card>

          <Card className="md:col-span-2 flex flex-col justify-between p-5">
            <div className="space-y-3 overflow-y-auto max-h-[380px] pr-1">
              {activeThread?.items.map((m) => {
                const mine = m.sender_id === user?.id;
                return (
                  <div key={m.id} className={`flex ${mine ? 'justify-end' : 'justify-start'}`}>
                    <div
                      className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-sm ${
                        mine
                          ? 'bg-[#E86A2C] text-white'
                          : 'bg-white/[0.08] border border-white/10 text-white/90'
                      }`}
                    >
                      <p className="leading-relaxed">{m.body}</p>
                      <p className="text-[10px] opacity-70 mt-1">{formatDateTime(m.created_at)}</p>
                    </div>
                  </div>
                );
              })}
            </div>

            <form onSubmit={handleSend} className="flex gap-2.5 pt-4 mt-4 border-t border-white/10">
              <input
                type="text"
                placeholder="Write a message..."
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                className="flex-1 bg-[#0D1319]/75 border border-white/15 rounded-full px-4 py-2.5 text-sm text-white focus:outline-none focus:border-[#E86A2C]"
              />
              <Button type="submit" loading={sending} icon={Send}>
                Send
              </Button>
            </form>
          </Card>
        </div>
      )}
    </div>
  );
}
