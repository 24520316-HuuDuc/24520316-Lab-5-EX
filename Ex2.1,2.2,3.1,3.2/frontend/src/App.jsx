import { useAuth } from './hooks/useAuth.js';
import { useEvidenceMcp } from './hooks/useEvidenceMcp.js';
import { firebaseConfigured } from './lib/firebase.js';
import LoginScreen from './components/LoginScreen.jsx';
import ChatWorkspace from './components/ChatWorkspace.jsx';
import ConfirmDialog from './components/ConfirmDialog.jsx';

export default function App() {
  const { user, loading } = useAuth();

  // Ex 3.1: tool read-only, đăng ký suốt vòng đời App
  useEvidenceMcp();

  if (!firebaseConfigured) {
    return (
      <main className="grid min-h-full place-items-center p-6">
        <div role="alert" className="max-w-lg rounded-xl border border-amber-500/40 bg-amber-500/10 p-6">
          <h1 className="mb-2 text-lg font-bold text-amber-300">Thiếu cấu hình Firebase</h1>
          <p className="text-sm text-slate-300">
            Copy <code>frontend/.env.example</code> thành <code>frontend/.env</code>, điền các biến{' '}
            <code>VITE_FIREBASE_*</code> và <code>VITE_PUSHER_*</code>, rồi chạy lại <code>npm run dev</code>.
          </p>
        </div>
      </main>
    );
  }

  if (loading) {
    return (
      <p role="status" className="grid min-h-full place-items-center text-slate-400">
        Đang kiểm tra đăng nhập…
      </p>
    );
  }

  return (
    <>
      {user ? <ChatWorkspace user={user} /> : <LoginScreen />}
      <ConfirmDialog />
    </>
  );
}
