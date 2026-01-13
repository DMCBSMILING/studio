'use client';
import { ReactNode, useMemo } from 'react';

import { initializeFirebase } from '.';
import {
  FirebaseProvider,
  type FirebaseContextValue,
} from '@/firebase/provider';

let app: FirebaseContextValue;

export function FirebaseClientProvider({ children }: { children: ReactNode }) {
  const value = useMemo(() => {
    if (!app) {
      app = initializeFirebase();
    }
    return app;
  }, []);

  return <FirebaseProvider value={value}>{children}</FirebaseProvider>;
}
