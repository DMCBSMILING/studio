import { collection, doc, getDoc, getDocs, query, where } from 'firebase/firestore';
import type { Bike, Rental, User, ParkingBay } from './types';
import { initializeFirebase } from '@/firebase';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError, type SecurityRuleContext } from '@/firebase/errors';

// This is a temporary solution to get the db instance.
// In a real app, you would likely use a different pattern.
const { db: firestore } = initializeFirebase();

async function getCollection<T>(collectionName: string): Promise<T[]> {
  const col = collection(firestore, collectionName);
  try {
    const snapshot = await getDocs(col);
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as T));
  } catch (err: any) {
    if (err.code === 'permission-denied') {
        const permissionError = new FirestorePermissionError({
          path: col.path,
          operation: 'list',
        } satisfies SecurityRuleContext);
        errorEmitter.emit('permission-error', permissionError);
    }
    // Return empty array on error to prevent app from crashing
    return [];
  }
}

async function getDocument<T>(collectionName: string, id: string): Promise<T | undefined> {
  const docRef = doc(firestore, collectionName, id);
   try {
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
      return { id: docSnap.id, ...docSnap.data() } as T;
    }
  } catch (err: any) {
     if (err.code === 'permission-denied') {
        const permissionError = new FirestorePermissionError({
          path: docRef.path,
          operation: 'get',
        } satisfies SecurityRuleContext);
        errorEmitter.emit('permission-error', permissionError);
    }
  }
  return undefined;
}

export const getBikes = async (): Promise<Bike[]> => getCollection<Bike>('bikes');
export const getRentals = async (): Promise<Rental[]> => getCollection<Rental>('rentals');
export const getUsers = async (): Promise<User[]> => getCollection<User>('users');
export const getParkingBays = async (): Promise<ParkingBay[]> => getCollection<ParkingBay>('parkingBays');

export const getUserById = async (id: string): Promise<User | undefined> => getDocument<User>('users', id);

export const getRentalByUserId = async (userId: string): Promise<Rental | undefined> => {
  const q = query(
    collection(firestore, 'rentals'),
    where('userId', '==', userId),
    where('endTime', '==', null)
  );
  try {
    const snapshot = await getDocs(q);
    if (snapshot.empty) {
      return undefined;
    }
    const doc = snapshot.docs[0];
    return { id: doc.id, ...doc.data() } as Rental;
  } catch (err: any) {
      if (err.code === 'permission-denied') {
        const permissionError = new FirestorePermissionError({
          path: 'rentals',
          operation: 'list',
        } satisfies SecurityRuleContext);
        errorEmitter.emit('permission-error', permissionError);
    }
    return undefined;
  }
};

export const getBikeById = async (id: string): Promise<Bike | undefined> => getDocument<Bike>('bikes', id);
