import { getApp, getApps, initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getDatabase } from 'firebase/database';

import { firebaseConfig } from './config';

export function initializeFirebase() {
  const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
  const db = getFirestore(app);
  const auth = getAuth(app);
  const rtdb = getDatabase(app);

  return { app, db, auth, rtdb };
}

export {
  FirebaseProvider,
  FirebaseClientProvider,
} from './client-provider';
export {
  useFirebase,
  useFirebaseApp,
  useFirestore,
  useAuth,
  useDatabase,
} from './provider';

export { useCollection } from './firestore/use-collection';
export { useDoc } from './firestore/use-doc';

export { useUser } from './auth/use-user';
export { useAnonymousAuth } from './auth/use-anonymous-auth';
