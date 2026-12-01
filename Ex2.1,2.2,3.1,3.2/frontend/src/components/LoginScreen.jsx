import { useState } from 'react';
import { LogIn, MessageSquare } from 'lucide-react';
import { signInWithGoogle } from '../lib/firebase.js';

export default function LoginScreen() {
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function login() {
    setBusy(true);
    setError('');
    try {
      await signInWithGoogle(); // Firebase v10+ modular: signInWithPopup(auth, provider)
    } catch (err) {
      if (err.code !== 'auth/popup-closed-by-user') setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="grid min-h-full place-items-center p-6">
      <div className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900 p-8 text-center">
        <MessageSquare aria-hidden="true" className="mx-auto mb-4 size-10 text-amber-400" />
        <h1 className="text-2xl font-bold">
          HANDCAM<span className="text-amber-400">CHAT</span>
        </h1>
        <p className="mt-2 text-slate-400">Real-time agentic chat workspace cho petition #HandcamForPGS</p>
        {error && (
          <p role="alert" className="mt-4 rounded-md bg-red-900/60 p-2 text-sm text-red-100">
            {error}
          </p>
        )}
        <button
          type="button"
          onClick={login}
          disabled={busy}
          className="mt-6 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-amber-400 font-semibold text-slate-950 hover:bg-amber-300 disabled:opacity-50"
        >
          <LogIn aria-hidden="true" className="size-5" />
          {busy ? 'Đang mở cửa sổ Google…' : 'Đăng nhập với Google'}
        </button>
      </div>
    </main>
  );
}
