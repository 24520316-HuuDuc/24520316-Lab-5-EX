/**
 * Thay thế react-ticker (đã ngừng bảo trì) bằng CSS @keyframes thuần.
 * Nội dung được nhân đôi, track chạy translateX(0 -> -50%) => vòng lặp liền mạch.
 * Bản sao thứ 2 aria-hidden để screen reader chỉ đọc 1 lần.
 */
export default function Marquee({ items, label = 'Tin nổi bật' }) {
  const text = items.join('   •   ');
  return (
    <div className="marquee" role="region" aria-label={label}>
      <div className="marquee__track">
        <span className="marquee__item">{text}&nbsp;&nbsp;&nbsp;•&nbsp;&nbsp;&nbsp;</span>
        <span className="marquee__item" aria-hidden="true">
          {text}&nbsp;&nbsp;&nbsp;•&nbsp;&nbsp;&nbsp;
        </span>
      </div>
    </div>
  );
}
