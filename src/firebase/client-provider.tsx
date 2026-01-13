'use client';
import { ReactNode, useMemo } from 'react';

import { initializeFirebase } from '.';
import {
  FirebaseProvider,
  type FirebaseContextValue,
} from '@/firebase/provider';
import { useAnonymousAuth } from './auth/use-anonymous-auth';

let app: FirebaseContextValue;

function AuthProvider({ children }: { children: ReactNode }) {
  // This hook will ensure the user is signed in anonymously.
  useAnonymousAuth();
  return <>{children}</>;
}


export function FirebaseClientProvider({ children }: { children: ReactNode }) {
  const value = useMemo(() => {
    if (!app) {
      app = initializeFirebase();
    }
    return app;
  }, []);

  return (
    <FirebaseProvider value={value}>
      <AuthProvider>
        {children}
      </AuthProvider>
    </FirebaseProvider>
  );
}
