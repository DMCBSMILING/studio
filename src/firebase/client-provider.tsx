'use client';
import { ReactNode, useMemo } from 'react';

import { initializeFirebase } from '.';
import {
  FirebaseProvider,
  type FirebaseContextValue,
} from '@/firebase/provider';
import { useAnonymousAuth } from './auth/use-anonymous-auth';
import { Loader2 } from 'lucide-react';

let app: FirebaseContextValue;

function AuthProvider({ children }: { children: ReactNode }) {
  // This hook will ensure the user is signed in anonymously.
  const { loading, error } = useAnonymousAuth();

  if (loading) {
    return (
      <div className="flex h-screen w-full items-center justify-center">
        <div className="flex flex-col items-center gap-2">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
            <p className="text-muted-foreground">Authenticating...</p>
        </div>
      </div>
    );
  }

  if (error) {
     return (
      <div className="flex h-screen w-full items-center justify-center">
        <div className="flex flex-col items-center gap-2 text-center p-4">
            <h2 className="text-xl font-bold text-destructive">Authentication Failed</h2>
            <p className="text-muted-foreground">Could not connect to the authentication service. Please check your network connection and Firebase project setup.</p>
            <p className="text-xs text-muted-foreground mt-4">Error: {error.message}</p>
        </div>
      </div>
    );
  }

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
