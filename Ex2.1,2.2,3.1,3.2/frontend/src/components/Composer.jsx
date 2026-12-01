import { useId, useState } from 'react';
import { Send, Loader } from 'lucide-react';
import { postMessageToApi } from '../api/client.js';

export default function Composer({ roomId }) {
  const inputId = useId();
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    const value = text.trim();
    if (!value || sending) return;
    setSending(true);
    setError('');
    try {
      await postMessageToApi(roomId, value);
      setText(''); // tin sẽ hiện khi sự kiện realtime về (Change Stream -> Pusher)
    } catch (err) {
      setError(err.status === 429 ? `Gửi quá nhanh: ${err.message}` : `Không gửi được: ${err.message}`);
    } finally {
      setSending(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="border-t border-slate-800 bg-slate-900/60 p-3">
      {error && (
        <p role="alert" className="mb-2 rounded-md bg-red-900/60 px-3 py-2 text-sm text-red-100">
          {error}
        </p>
      )}
      <div className="flex gap-2">
        <label htmlFor={inputId} className="sr-only">
          Nhập tin nhắn cho phòng {roomId}
        </label>
        <input
          id={inputId}
          value={text}
          onChange={(e) => setText(e.target.value)}
          maxLength={1000}
          autoComplete="off"
          placeholder={`Nhắn vào #${roomId}…`}
          className="min-h-11 flex-1 rounded-lg border border-slate-700 bg-slate-950 px-3 text-slate-100 placeholder:text-slate-500"
        />
        <button
          type="submit"
          disabled={sending || !text.trim()}
          className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-amber-400 px-4 font-semibold text-slate-950 hover:bg-amber-300 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {sending ? <Loader aria-hidden="true" className="size-4 animate-spin" /> : <Send aria-hidden="true" className="size-4" />}
          Gửi
        </button>
      </div>
    </form>
  );
}
