import { useEffect, useState } from 'react';
import { Wifi, WifiOff, Cable } from 'lucide-react';
import { subscribeWsCount } from '../debug/wsCounter.js';

/** Trạng thái kết nối: dùng cả icon + chữ (không chỉ dựa vào màu – WCAG 1.4.1) */
export default function StatusBar({ connectionState }) {
  const [wsCount, setWsCount] = useState(0);
  useEffect(() => subscribeWsCount(setWsCount), []);

  const connected = connectionState === 'connected';
  const Icon = connected ? Wifi : WifiOff;

  return (
    <div className="flex items-center gap-2 text-xs" role="status" aria-live="polite">
      <span
        className={`inline-flex items-center gap-1 rounded-full px-2 py-1 font-medium ${
          connected ? 'bg-emerald-500/15 text-emerald-300' : 'bg-amber-500/15 text-amber-300'
        }`}
      >
        <Icon aria-hidden="true" className="size-3.5" />
        Pusher: {connectionState}
      </span>
      {import.meta.env.DEV && (
        <span
          className={`inline-flex items-center gap-1 rounded-full px-2 py-1 font-mono ${
            wsCount === 1 ? 'bg-emerald-500/15 text-emerald-300' : 'bg-red-500/15 text-red-300'
          }`}
          title="Số WebSocket đang mở trên trang (mục tiêu: đúng 1)"
        >
          <Cable aria-hidden="true" className="size-3.5" />
          Active WebSocket: {wsCount}
        </span>
      )}
    </div>
  );
}
