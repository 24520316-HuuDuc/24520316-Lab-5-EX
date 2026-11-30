import { useEffect, useState } from 'react';

/**
 * HUD kiểm chứng (Verification Metrics): đếm số <video> đang phát trên toàn trang.
 * Sau khi cuộn nhanh, con số phải luôn = 1 -> auto-pause hoạt động đúng.
 */
export default function PlaybackHUD() {
  const [stats, setStats] = useState({ playing: 0, total: 0 });

  useEffect(() => {
    const id = setInterval(() => {
      const videos = [...document.querySelectorAll('video')];
      const playing = videos.filter((v) => !v.paused && !v.ended).length;
      setStats({ playing, total: videos.length });
    }, 250);
    return () => clearInterval(id);
  }, []);

  const ok = stats.playing <= 1;
  return (
    <div className={`hud ${ok ? 'hud--ok' : 'hud--bad'}`} role="status" aria-live="polite">
      <span aria-hidden="true">{ok ? '✔' : '✖'}</span> Playing {stats.playing}/{stats.total}
    </div>
  );
}
