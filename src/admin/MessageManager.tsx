import { useCallback, useEffect, useState } from 'react';
import { Mail, MailOpen, Trash2, RefreshCw } from 'lucide-react';
import { useToast } from '../context/ToastContext';
import { fetchMessages, markMessageRead, deleteMessage } from '../firebase/firestore';
import { formatFirestoreDate } from '../utils/validation';
import { LoadingSpinner } from '../components/Loading';
import type { ContactMessage } from '../types/portfolio';

export function MessageManager({ onCountChange }: { onCountChange?: (unread: number, total: number) => void }) {
  const { showToast } = useToast();
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const list = await fetchMessages();
      setMessages(list);
      onCountChange?.(list.filter((m) => !m.isRead).length, list.length);
    } catch (err) {
      console.error(err);
      showToast('Could not load contact messages.', 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast, onCountChange]);

  useEffect(() => {
    load();
  }, [load]);

  const toggleRead = async (msg: ContactMessage) => {
    try {
      await markMessageRead(msg.id, !msg.isRead);
      const updated = messages.map((m) => (m.id === msg.id ? { ...m, isRead: !m.isRead } : m));
      setMessages(updated);
      onCountChange?.(updated.filter((m) => !m.isRead).length, updated.length);
      showToast(msg.isRead ? 'Marked as unread.' : 'Marked as read.', 'success');
    } catch {
      showToast('Failed to update message status.', 'error');
    }
  };

  const handleDelete = async (msg: ContactMessage) => {
    if (!window.confirm(`Delete message from ${msg.name}?`)) return;
    try {
      await deleteMessage(msg.id);
      const updated = messages.filter((m) => m.id !== msg.id);
      setMessages(updated);
      onCountChange?.(updated.filter((m) => !m.isRead).length, updated.length);
      showToast('Message deleted.', 'success');
    } catch {
      showToast('Failed to delete message.', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="font-display text-2xl font-bold text-ink">Contact Messages</h2>
          <p className="mt-1 text-sm text-muted">
            Messages submitted through the public contact form are stored privately for review.
          </p>
        </div>
        <button
          type="button"
          onClick={load}
          className="inline-flex min-h-[40px] shrink-0 items-center gap-2 rounded-lg border border-hairline bg-card px-4 text-sm font-medium text-ink hover:bg-surface"
        >
          <RefreshCw className="h-4 w-4" />
          Refresh
        </button>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading messages..." />
      ) : messages.length === 0 ? (
        <div className="rounded-2xl border border-hairline bg-card p-12 text-center">
          <Mail className="mx-auto mb-3 h-8 w-8 text-muted/60" aria-hidden="true" />
          <p className="text-sm text-muted">No contact messages received yet.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {messages.map((msg) => (
            <article
              key={msg.id}
              className={`rounded-2xl border p-6 transition-colors ${
                msg.isRead
                  ? 'border-hairline bg-card opacity-85'
                  : 'border-[#FFC928]/60 bg-card'
              }`}
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-medium text-muted">
                    <span className={msg.isRead ? 'text-muted' : 'text-accent-brand'}>
                      {msg.isRead ? 'Read' : 'Unread'}
                    </span>
                    <span className="mx-2 opacity-50" aria-hidden="true">·</span>
                    <span>{formatFirestoreDate(msg.createdAt) || 'Just now'}</span>
                  </p>
                  <h3 className="mt-1 font-display text-lg font-bold text-ink">{msg.subject}</h3>
                  <p className="mt-0.5 text-sm text-muted">
                    From <span className="font-medium text-ink">{msg.name}</span> ({msg.email})
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => toggleRead(msg)}
                    className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-hairline px-3 text-xs font-medium text-ink hover:border-[#FFC928]"
                  >
                    {msg.isRead ? <Mail className="h-3.5 w-3.5" /> : <MailOpen className="h-3.5 w-3.5" />}
                    {msg.isRead ? 'Mark Unread' : 'Mark Read'}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(msg)}
                    className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-hairline px-3 text-xs font-medium text-rose-500 hover:bg-rose-500/10"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete
                  </button>
                </div>
              </div>
              <p className="mt-4 whitespace-pre-wrap border-t border-hairline pt-4 text-sm leading-relaxed text-ink/90">
                {msg.message}
              </p>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
