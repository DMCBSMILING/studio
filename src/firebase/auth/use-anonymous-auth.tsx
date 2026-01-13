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
    const signIn = async () => {
      if (!auth) {
        setLoading(false);
        return;
      }

      // If there's already a user, we don't need to do anything.
      if (user) {
        setLoading(false);
        return;
      }

      // If user state is still loading, wait.
      if (userLoading) {
        return;
      }
      
      try {
        await signInAnonymously(auth);
      } catch (e: any) {
        console.error("Anonymous sign-in failed", e);
        setError(e);
      } finally {
        setLoading(false);
      }
    };

    signIn();
  }, [auth, user, userLoading]);

  return { loading, error };
}
