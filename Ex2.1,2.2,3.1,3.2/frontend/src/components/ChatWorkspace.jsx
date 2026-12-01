import { useCallback, useEffect, useState } from 'react';
import { Hash, LogOut } from 'lucide-react';
import { useRealtimeRoom } from '../hooks/useRealtimeRoom.js';
import { useSupportMessageMcp } from '../hooks/useSupportMessageMcp.js';
import { getMessages } from '../api/client.js';
import { signOutUser } from '../lib/firebase.js';
import MessageList from './MessageList.jsx';
import Composer from './Composer.jsx';
import StatusBar from './StatusBar.jsx';
import AgentSimulator from './AgentSimulator.jsx';

const ROOMS = [
  { id: 'general', label: 'general' },
  { id: 'pgs-handcam', label: 'pgs-handcam' },
  { id: 'support', label: 'support' },
];

function mergeMessages(prev, incoming) {
  const map = new Map(prev.map((m) => [m._id, m]));
  for (const m of incoming) map.set(m._id, m);
  return [...map.values()].sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
}

export default function ChatWorkspace({ user }) {
  const [roomId, setRoomId] = useState('general');
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  // Sprint 3: tool ghi chỉ tồn tại khi đã đăng nhập
  useSupportMessageMcp(Boolean(user));

  // Lịch sử khi đổi phòng
  useEffect(() => {
    const ctrl = new AbortController();
    setMessages([]);
    setLoading(true);
    setLoadError('');
    getMessages(roomId, ctrl.signal)
      .then((docs) => setMessages((prev) => mergeMessages(prev, docs)))
      .catch((err) => err.name !== 'AbortError' && setLoadError(err.message))
      .finally(() => !ctrl.signal.aborted && setLoading(false));
    return () => ctrl.abort();
  }, [roomId]);

  // Realtime: 1 WebSocket, chỉ tạo lại khi roomId đổi
  const handleIncoming = useCallback(
    (msg) => {
      if (msg.roomId && msg.roomId !== roomId) return;
      setMessages((prev) => mergeMessages(prev, [msg])); // dedupe theo _id
    },
    [roomId]
  );
  const connectionState = useRealtimeRoom(roomId, handleIncoming);

  return (
    <div className="flex h-full flex-col">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 px-4 py-3">
        <h1 className="text-lg font-black tracking-widest">
          HANDCAM<span className="text-amber-400">CHAT</span>
        </h1>
        <StatusBar connectionState={connectionState} />
        <div className="flex items-center gap-3">
          {user.photoURL && <img src={user.photoURL} alt="" className="size-8 rounded-full" referrerPolicy="no-referrer" />}
          <span className="text-sm">{user.displayName ?? user.email}</span>
          <button
            type="button"
            onClick={signOutUser}
            className="inline-flex min-h-11 items-center gap-1 rounded-lg border border-slate-700 px-3 text-sm hover:bg-slate-800"
          >
            <LogOut aria-hidden="true" className="size-4" /> Đăng xuất
          </button>
        </div>
      </header>

      <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
        <nav aria-label="Phòng chat" className="flex gap-1 border-b border-slate-800 p-2 lg:w-52 lg:flex-col lg:border-r lg:border-b-0">
          {ROOMS.map((r) => (
            <button
              key={r.id}
              type="button"
              onClick={() => setRoomId(r.id)}
              aria-current={roomId === r.id ? 'page' : undefined}
              className={`inline-flex min-h-11 items-center gap-1 rounded-lg px-3 text-left text-sm ${
                roomId === r.id ? 'bg-amber-400/15 font-semibold text-amber-300' : 'text-slate-300 hover:bg-slate-800'
              }`}
            >
              <Hash aria-hidden="true" className="size-4" /> {r.label}
            </button>
          ))}
        </nav>

        <main className="flex min-h-0 min-w-0 flex-1 flex-col" aria-label={`Phòng ${roomId}`}>
          {loadError && (
            <p role="alert" className="m-3 rounded-md bg-red-900/60 p-2 text-sm text-red-100">
              Không tải được lịch sử: {loadError}
            </p>
          )}
          <MessageList roomId={roomId} messages={messages} currentUid={user.uid} loading={loading} />
          <Composer roomId={roomId} />
        </main>

        <AgentSimulator roomId={roomId} />
      </div>
    </div>
  );
}
