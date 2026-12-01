/**
 * Modernize Auth SDK: Firebase v10+ Modular API (tree-shakable).
 * Thay cho namespace v8 cũ: firebase.initializeApp(...) / firebase.auth().signInWithPopup(...)
 */
import { initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  onAuthStateChanged,
} from 'firebase/auth';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

export const firebaseConfigured = Boolean(firebaseConfig.apiKey && firebaseConfig.projectId);

// Thiếu config -> không init (App sẽ hiện hướng dẫn điền .env thay vì crash trắng trang)
export const firebaseApp = firebaseConfigured ? initializeApp(firebaseConfig) : null;
export const auth = firebaseApp ? getAuth(firebaseApp) : null;

const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export const signInWithGoogle = () => signInWithPopup(auth, googleProvider);
export const signOutUser = () => signOut(auth);
export { onAuthStateChanged };

export async function getIdToken() {
  const user = auth?.currentUser;
  if (!user) throw new Error('Bạn chưa đăng nhập');
  return user.getIdToken();
}

// Dev helper: lấy token để test bằng api.http
if (import.meta.env.DEV) window.__getIdToken = getIdToken;
