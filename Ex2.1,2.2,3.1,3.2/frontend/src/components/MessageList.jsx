import { useEffect, useRef } from 'react';
import { Bot, ShieldCheck } from 'lucide-react';

const timeFmt = new Intl.DateTimeFormat('vi-VN', { hour: '2-digit', minute: '2-digit', second: '2-digit' });

const ROLE_BADGE = {
  agent: { label: 'AI Agent', icon: Bot, cls: 'bg-violet-500/20 text-violet-200' },
  system: { label: 'System', icon: ShieldCheck, cls: 'bg-sky-500/20 text-sky-200' },
};

/**
 * role="log" + aria-live="polite": screen reader đọc tin MỚI khi rảnh,
 * không cắt ngang người dùng (WCAG 2.2 – 4.1.3 Status Messages).
 */
export default function MessageList({ roomId, messages, currentUid, loading }) {
  const endRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: 'end' });
  }, [messages.length]);

  return (
    <div className="flex-1 overflow-y-auto px-4 py-4">
      {loading && <p className="text-center text-sm text-slate-400" role="status">Đang tải lịch sử…</p>}
      {!loading && messages.length === 0 && (
        <p className="mt-10 text-center text-slate-400">Chưa có tin nhắn nào trong #{roomId}. Hãy mở lời!</p>
      )}

      <ol
        role="log"
        aria-live="polite"
        aria-relevant="additions"
        aria-label={`Tin nhắn trong phòng ${roomId}`}
        className="flex flex-col gap-3"
      >
        {messages.map((m) => {
          const mine = m.senderUid === currentUid && m.role === 'user';
          const badge = ROLE_BADGE[m.role];
          const Icon = badge?.icon;
          return (
            <li key={m._id} className={`flex ${mine ? 'justify-end' : 'justify-start'}`}>
              <div
                className={`max-w-[78%] rounded-2xl px-4 py-2 ${
                  mine ? 'rounded-br-sm bg-amber-400 text-slate-950' : 'rounded-bl-sm bg-slate-800 text-slate-100'
                }`}
              >
                <p className={`mb-0.5 flex flex-wrap items-center gap-2 text-xs ${mine ? 'text-slate-800' : 'text-slate-400'}`}>
                  <span className="font-semibold">{mine ? 'Bạn' : m.senderName}</span>
                  {badge && (
                    <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 ${badge.cls}`}>
                      <Icon aria-hidden="true" className="size-3" />
                      {badge.label}
                    </span>
                  )}
                  <time dateTime={m.createdAt}>{timeFmt.format(new Date(m.createdAt))}</time>
                </p>
                <p className="whitespace-pre-wrap break-words">{m.text}</p>
              </div>
            </li>
          );
        })}
      </ol>
      <div ref={endRef} />
    </div>
  );
}
