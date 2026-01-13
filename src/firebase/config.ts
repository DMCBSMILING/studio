import { initializeApp, getApps, getApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';

// Replace this with your own Firebase configuration.
export const firebaseConfig = {
  apiKey: 'AIzaSyAr32WTg1lyDhy-ZgynpaYy_9xMagK9kW0',
  authDomain: 'studio-1447982650-b0070.firebaseapp.com',
  projectId: 'studio-1447982650-b0070',
  appId: '1:447220215188:web:45472f84ddf9db97a9f381',
  messagingSenderId: '447220215188',
  databaseURL: 'https://studio-1447982650-b0070-default-rtdb.firebaseio.com/',
};

const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
export const db = getFirestore(app);
