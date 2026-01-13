'use client';

import { useEffect, useState } from 'react';
import { signInAnonymously } from 'firebase/auth';
import { useAuth } from '@/firebase';
import { useUser } from './use-user';

export function useAnonymousAuth() {
  const auth = useAuth();
  const { user, loading: userLoading } = useUser();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    if (!auth) {
      setError(new Error("Firebase Auth is not initialized."));
      setLoading(false);
      return;
    }

    // Wait until the initial user state is determined.
    if (userLoading) {
      return;
    }

    // If there's already a user, we're done.
    if (user) {
      setLoading(false);
      return;
    }

    // If no user, attempt to sign in anonymously.
    signInAnonymously(auth)
      .catch((e: any) => {
        console.error("Anonymous sign-in failed", e);
        setError(e);
        setLoading(false);
      });
      // The `onAuthStateChanged` listener in `useUser` will handle setting the user,
      // which will then cause this effect to re-evaluate and setLoading(false) in the `if (user)` block above.
      // We don't set loading to false here to avoid a flicker.

  }, [auth, user, userLoading]);

  return { loading, error };
}
