import { useEffect, useRef, useState } from 'react';
import { endorseReel } from '../api/reels.js';

const VISIBLE_RATIO = 0.75;

export default function ReelCard({ reel, index, total, muted, onToggleMute }) {
  const containerRef = useRef(null);
  const videoRef = useRef(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [count, setCount] = useState(reel.endorsements ?? 0);
  const [inFlight, setInFlight] = useState(0);
  const [error, setError] = useState('');
  const [pulseKey, setPulseKey] = useState(0);

  // ===== Auto-play lifecycle: IntersectionObserver({ threshold: 0.75 }) =====
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      // Lưu ý: isIntersecting vẫn = true khi tỉ lệ hiển thị tụt từ 0.9 xuống 0.5
      // (vẫn còn giao nhau), nên kiểm tra thêm intersectionRatio để pause ngay
      // khi reel không còn chiếm >= 75% màn hình.
      if (entry.isIntersecting && entry.intersectionRatio >= VISIBLE_RATIO) {
        videoRef.current?.play().catch(() => {});
      } else {
        videoRef.current?.pause();
      }
    }, { threshold: VISIBLE_RATIO });

    if (containerRef.current) observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, []);

  // React không luôn đồng bộ thuộc tính `muted` -> set trực tiếp lên element
  useEffect(() => {
    if (videoRef.current) videoRef.current.muted = muted;
  }, [muted]);

  // Đồng bộ khi feed reload dữ liệu mới từ server
  useEffect(() => {
    setCount((c) => Math.max(c, reel.endorsements ?? 0));
  }, [reel.endorsements]);

  // ===== Wire UI -> PATCH /api/v2/reels/:id/endorse =====
  async function handleEndorse() {
    setError('');
    setCount((c) => c + 1);          // optimistic
    setInFlight((n) => n + 1);
    setPulseKey((k) => k + 1);
    try {
      const updated = await endorseReel(reel._id);
      // Response có thể về không theo thứ tự; vì $inc chỉ tăng nên lấy max
      setCount((c) => Math.max(c, updated.endorsements));
    } catch (err) {
      setCount((c) => Math.max(0, c - 1)); // rollback
      setError(`Endorse thất bại: ${err.message}`);
    } finally {
      setInFlight((n) => n - 1);
    }
  }

  function togglePlay() {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) v.play().catch(() => {});
    else v.pause();
  }

  return (
    <article
      ref={containerRef}
      className="reel"
      aria-label={`Reel ${index + 1} / ${total}: ${reel.title}`}
      aria-posinset={index + 1}
      aria-setsize={total}
    >
      <video
        ref={videoRef}
        className="reel__video"
        src={reel.videoUrl}
        poster={reel.poster || undefined}
        muted={muted}
        loop
        playsInline
        preload="metadata"
        onPlay={() => {
          setIsPlaying(true);
          console.info(`[ReelCard #${index + 1}] ▶ play`);
        }}
        onPause={() => {
          setIsPlaying(false);
          console.info(`[ReelCard #${index + 1}] ⏸ pause`);
        }}
        onClick={togglePlay}
        aria-label={`Video: ${reel.title}`}
      />

      <span className={`reel__state ${isPlaying ? 'is-playing' : ''}`} aria-hidden="true">
        {isPlaying ? '● PLAYING' : '❚❚ PAUSED'}
      </span>

      <div className="reel__meta">
        <p className="reel__creator">@{reel.creator}</p>
        <h2 className="reel__title">{reel.title}</h2>
        {reel.caption && <p className="reel__caption">{reel.caption}</p>}
      </div>

      <div className="reel__actions">
        <button
          type="button"
          className="action-btn action-btn--endorse"
          onClick={handleEndorse}
          aria-label={`Endorse reel "${reel.title}". Hiện có ${count} lượt`}
          aria-describedby={error ? `err-${reel._id}` : undefined}
        >
          <span key={pulseKey} className="action-btn__icon pulse" aria-hidden="true">✊</span>
          <span className="action-btn__count">{count.toLocaleString('vi-VN')}</span>
          <span className="action-btn__label">Endorse{inFlight > 0 ? '…' : ''}</span>
        </button>

        <button
          type="button"
          className="action-btn"
          onClick={onToggleMute}
          aria-pressed={!muted}
          aria-label={muted ? 'Bật âm thanh' : 'Tắt âm thanh'}
        >
          <span className="action-btn__icon" aria-hidden="true">{muted ? '🔇' : '🔊'}</span>
          <span className="action-btn__label">{muted ? 'Muted' : 'Sound'}</span>
        </button>

        <button
          type="button"
          className="action-btn"
          onClick={togglePlay}
          aria-pressed={isPlaying}
          aria-label={isPlaying ? 'Tạm dừng video' : 'Phát video'}
        >
          <span className="action-btn__icon" aria-hidden="true">{isPlaying ? '⏸' : '▶'}</span>
          <span className="action-btn__label">{isPlaying ? 'Pause' : 'Play'}</span>
        </button>
      </div>

      {error && (
        <p id={`err-${reel._id}`} className="reel__error" role="alert">
          {error}
        </p>
      )}
    </article>
  );
}
