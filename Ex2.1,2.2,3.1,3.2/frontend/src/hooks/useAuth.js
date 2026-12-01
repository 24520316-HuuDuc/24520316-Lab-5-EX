import { useEffect, useState } from 'react';
import { auth, onAuthStateChanged } from '../lib/firebase.js';

export function useAuth() {
  const [user, setUser] = useState(auth?.currentUser ?? null);
  const [loading, setLoading] = useState(Boolean(auth) && !auth.currentUser);

  useEffect(() => {
    if (!auth) return;
    return onAuthStateChanged(auth, (u) => {
      setUser(u);
      setLoading(false);
    });
  }, []);

  return { user, loading };
}
