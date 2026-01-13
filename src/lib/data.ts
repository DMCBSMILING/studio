import { collection, doc, getDoc, getDocs, query, where } from 'firebase/firestore';
import { db } from '@/firebase/config'; // This will need to be the initialized firestore instance.
import type { Bike, Rental, User, ParkingBay } from './types';
import { initializeFirebase } from '@/firebase';

// This is a temporary solution to get the db instance.
// In a real app, you would likely use a different pattern.
const { db: firestore } = initializeFirebase();

async function getCollection<T>(collectionName: string): Promise<T[]> {
  const col = collection(firestore, collectionName);
  const snapshot = await getDocs(col);
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as T));
}

async function getDocument<T>(collectionName: string, id: string): Promise<T | undefined> {
  const docRef = doc(firestore, collectionName, id);
  const docSnap = await getDoc(docRef);
  if (docSnap.exists()) {
    return { id: docSnap.id, ...docSnap.data() } as T;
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
  const snapshot = await getDocs(q);
  if (snapshot.empty) {
    return undefined;
  }
  const doc = snapshot.docs[0];
  return { id: doc.id, ...doc.data() } as Rental;
};

export const getBikeById = async (id: string): Promise<Bike | undefined> => getDocument<Bike>('bikes', id);
