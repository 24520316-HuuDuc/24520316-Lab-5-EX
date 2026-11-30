import { useEffect, useRef, useState } from 'react';
import ReelCard from './ReelCard.jsx';
import { fetchReels } from '../api/reels.js';

export default function ReelFeed() {
  const feedRef = useRef(null);
  const [reels, setReels] = useState([]);
  const [status, setStatus] = useState('loading'); // loading | ready | error
  const [error, setError] = useState('');
  const [muted, setMuted] = useState(true); // autoplay policy: phải muted mới tự phát

  useEffect(() => {
    const ctrl = new AbortController();
    fetchReels(ctrl.signal)
      .then((data) => {
        setReels(data);
        setStatus('ready');
      })
      .catch((err) => {
        if (err.name === 'AbortError') return;
        setError(err.message);
        setStatus('error');
      });
    return () => ctrl.abort();
  }, []);

  // Điều hướng bàn phím: ↑/↓, PageUp/PageDown, Space
  function handleKeyDown(e) {
    const el = feedRef.current;
    if (!el) return;
    const map = { ArrowDown: 1, PageDown: 1, ' ': 1, ArrowUp: -1, PageUp: -1 };
    const dir = map[e.key];
    if (!dir || e.target.tagName === 'BUTTON') return;
    e.preventDefault();
    el.scrollBy({ top: dir * el.clientHeight, behavior: 'smooth' });
  }

  if (status === 'loading') {
    return <div className="feed feed--center" role="status">Đang tải reels…</div>;
  }
  if (status === 'error') {
    return (
      <div className="feed feed--center" role="alert">
        Không tải được reels: {error}
        <br />
        <small>Kiểm tra backend đã chạy ở http://localhost:5000 và đã `npm run seed`.</small>
      </div>
    );
  }
  if (!reels.length) {
    return <div className="feed feed--center">Chưa có reel nào. Chạy `npm run seed` ở backend.</div>;
  }

  return (
    <main
      ref={feedRef}
      className="feed"
      role="feed"
      aria-busy={false}
      aria-label="Handcam reels"
      tabIndex={0}
      onKeyDown={handleKeyDown}
    >
      {reels.map((reel, i) => (
        <ReelCard
          key={reel._id}
          reel={reel}
          index={i}
          total={reels.length}
          muted={muted}
          onToggleMute={() => setMuted((m) => !m)}
        />
      ))}
    </main>
  );
}
