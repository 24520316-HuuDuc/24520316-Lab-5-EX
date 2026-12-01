import { useEffect, useRef, useState } from 'react';
import Pusher from 'pusher-js';

/**
 * Ex 2.1 – Killing the Slide 16 WebSocket leak.
 *  - Effect chỉ phụ thuộc [roomId] -> không tạo socket mới mỗi lần re-render
 *  - Cleanup: unbind_all + unsubscribe + disconnect -> đóng socket cũ khi đổi phòng/unmount
 *  - Key lấy từ import.meta.env (không hardcode)
 *  - onMessage giữ trong ref => luôn gọi bản mới nhất mà KHÔNG phải đưa vào deps
 */
export function useRealtimeRoom(roomId, onMessage) {
  const onMessageRef = useRef(onMessage);
  const [connectionState, setConnectionState] = useState('initialized');

  useEffect(() => {
    onMessageRef.current = onMessage;
  });

  useEffect(() => {
    if (!roomId) return;
    const client = new Pusher(import.meta.env.VITE_PUSHER_KEY, {
      cluster: import.meta.env.VITE_PUSHER_CLUSTER,
    });
    const handleState = ({ current }) => setConnectionState(current);
    client.connection.bind('state_change', handleState);

    const channel = client.subscribe(`room-${roomId}`);
    channel.bind('chat-message', (data) => onMessageRef.current?.(data));

    return () => {
      channel.unbind_all();
      client.unsubscribe(`room-${roomId}`);
      client.connection.unbind('state_change', handleState);
      client.disconnect();
    };
  }, [roomId]); // Strict dependency: roomId only

  return connectionState;
}
