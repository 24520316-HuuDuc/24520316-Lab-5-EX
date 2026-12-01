/**
 * Sprint 3 – Protocol verification (chỉ chạy ở dev).
 * Đếm số WebSocket đang mở trên trang để hiện badge "WebSocket: 1".
 * Bằng chứng chính vẫn là DevTools > Network > WS.
 * Phải import TRƯỚC pusher-js (xem main.jsx).
 */
const listeners = new Set();
const open = new Set();
const emit = () => listeners.forEach((fn) => fn(open.size));

if (import.meta.env.DEV && typeof window !== 'undefined' && !window.WebSocket.__counted) {
  const NativeWebSocket = window.WebSocket;
  class CountedWebSocket extends NativeWebSocket {
    constructor(...args) {
      super(...args);
      open.add(this);
      emit();
      this.addEventListener('close', () => {
        open.delete(this);
        emit();
      });
    }
  }
  CountedWebSocket.__counted = true;
  window.WebSocket = CountedWebSocket;
}

export function subscribeWsCount(fn) {
  listeners.add(fn);
  fn(open.size);
  return () => listeners.delete(fn);
}
