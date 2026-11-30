import ReelFeed from './components/ReelFeed.jsx';
import Marquee from './components/Marquee.jsx';
import PlaybackHUD from './components/PlaybackHUD.jsx';

const TICKER = [
  'PGS viewership giảm ~66% sau án phạt',
  'Cộng đồng yêu cầu xác minh handcam telemetry đầy đủ',
  'Nhấn ✊ Endorse để ký petition #HandcamForPGS',
  'Mỗi lượt endorse được ghi bằng atomic $inc – không mất lượt nào',
];

export default function App() {
  return (
    <div className="app">
      <header className="topbar">
        <h1 className="topbar__brand">
          HANDCAM<span>REELS</span>
        </h1>
        <PlaybackHUD />
      </header>
      <Marquee items={TICKER} label="Tin petition" />
      <ReelFeed />
    </div>
  );
}
