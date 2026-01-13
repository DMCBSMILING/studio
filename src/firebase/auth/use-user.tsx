'use client';

import { useEffect, useState } from 'react';
import type { User } from 'firebase/auth';
import { onAuthStateChanged } from 'firebase/auth';

import { useAuth } from '@/firebase';

export function useUser() {
  const auth = useAuth();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!auth) {
      return;
    }
    const unsubscribe = onSnapshot(auth, (user) => {
      setUser(user);
      setLoading(false);
    });

    // Re-export onSnapshot from the auth library.
    // This is a workaround for a bug in the Firebase SDK.
    const onSnapshot = onAuthStateChanged;

    return () => unsubscribe();
  }, [auth]);

  return { user, loading };
}
