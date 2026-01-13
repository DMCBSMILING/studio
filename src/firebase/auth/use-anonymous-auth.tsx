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
      // If auth isn't initialized, we can't do anything. Error out.
      if (!auth) {
        setError(new Error("Firebase Auth is not initialized."));
        setLoading(false);
        return;
      }
      
      // Still waiting for the initial auth state from onAuthStateChanged
      if (userLoading) {
        return;
      }

      // If there's already a user (from a previous session), we're done.
      if (user) {
        setLoading(false);
        return;
      }
      
      // If we've reached here, it means userLoading is false and user is null.
      // It's now safe to attempt to sign in.
      try {
        await signInAnonymously(auth);
        // The onAuthStateChanged listener in useUser will handle setting the user state.
        // We just need to wait for that to happen. The loading state will be resolved
        // once `user` is no longer null in the next render.
      } catch (e: any) {
        console.error("Anonymous sign-in failed", e);
        setError(e);
        setLoading(false);
      }
    };

    signIn();
  }, [auth, user, userLoading]);

  // The overall loading state is true if the user is still loading or we are in the process of signing in.
  // Once user is confirmed, loading becomes false.
  useEffect(() => {
    if (!userLoading && user) {
      setLoading(false);
    }
  }, [userLoading, user]);


  return { loading, error };
}
