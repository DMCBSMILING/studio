
import { collection, getDocs, writeBatch, doc } from 'firebase/firestore';
import { db } from '@/firebase/config';
import type { Bike, Rental, User, ParkingBay } from './types';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

// --- DUMMY DATA ---

const DUMMY_USERS: User[] = [
  {
    id: 'user-1',
    name: 'Juan dela Cruz',
    avatarUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3NDE5ODJ8MHwxfHNlYXJjaHwxfHxwZXJzb24lMjBwb3J0cmFpdHxlbnwwfHx8fDE3NjgyMzk0NDl8MA&ixlib=rb-4.1.0&q=80&w=1080',
  },
];

const DUMMY_PARKING_BAYS: ParkingBay[] = [
    { id: 'bay-1', name: 'SM Lanang Premier', location: { lat: 7.0945, lng: 125.6334 }, capacity: 20, currentBikes: 5 },
    { id: 'bay-2', name: 'Ateneo de Davao University', location: { lat: 7.0722, lng: 125.6131 }, capacity: 15, currentBikes: 8 },
    { id: 'bay-3', name: 'Gaisano Mall of Davao', location: { lat: 7.0815, lng: 125.6111 }, capacity: 25, currentBikes: 12 },
];

const DUMMY_BIKES: Omit<Bike, 'id'>[] = [
  { model: 'CityCruiser X', location: { lat: 7.0730, lng: 125.6135 }, batteryLevel: 88, status: 'available' },
  { model: 'EcoRide Plus', location: { lat: 7.0950, lng: 125.6330 }, batteryLevel: 100, status: 'available' },
  { model: 'UrbanGlide-X', location: { lat: 7.0810, lng: 125.6115 }, batteryLevel: 65, status: 'rented' },
  { model: 'CityCruiser X', location: { lat: 7.0725, lng: 125.6125 }, batteryLevel: 45, status: 'maintenance' },
  { model: 'EcoRide Plus', location: { lat: 7.0940, lng: 125.6340 }, batteryLevel: 92, status: 'available' },
  { model: 'Nighthawk Pro', location: { lat: 7.0800, lng: 125.6100 }, batteryLevel: 15, status: 'locked' },
];

const DUMMY_RENTALS: Rental[] = [
  { 
    id: 'rental-1', 
    bikeId: 'bike-003', 
    userId: 'user-1', 
    startTime: new Date(Date.now() - 30 * 60 * 1000).toISOString(), // 30 minutes ago
    expectedEndTime: new Date(Date.now() + 30 * 60 * 1000).toISOString(),
    endTime: null, 
    cost: null 
  },
   { 
    id: 'rental-2', 
    bikeId: 'bike-007', 
    userId: 'user-2', 
    startTime: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(), // 2 days ago
    expectedEndTime: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000 + 60 * 60 * 1000).toISOString(), // ended 1 hour later
    endTime: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000 + 60 * 60 * 1000).toISOString(), 
    cost: 120
  },
];


// --- API FUNCTIONS ---

export const getBikes = async (): Promise<Bike[]> => {
  if (!db) {
    console.error("Firestore is not initialized.");
    return [];
  }
  const bikesCollection = collection(db, 'bikes');
  
  try {
    const snapshot = await getDocs(bikesCollection);

    // If the collection is empty, seed it with dummy data.
    if (snapshot.empty) {
      console.log("Bikes collection is empty, seeding with dummy data...");
      const batch = writeBatch(db);
      DUMMY_BIKES.forEach(bike => {
        const docRef = doc(bikesCollection); // Auto-generate ID
        batch.set(docRef, bike);
      });
      
      try {
        await batch.commit();
        console.log("Successfully seeded bikes collection.");
        // After seeding, fetch again to get the data with IDs.
        const newSnapshot = await getDocs(bikesCollection);
        return newSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Bike));
      } catch (commitError: any) {
         if (commitError.code === 'permission-denied') {
            const permissionError = new FirestorePermissionError({
              path: 'bikes',
              operation: 'write', 
            });
            errorEmitter.emit('permission-error', permissionError);
          } else {
              console.error("An unexpected error occurred during batch commit:", commitError);
          }
          return []; // Return empty array on commit error
      }
    }
    
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Bike));

  } catch (error: any) {
    if (error.code === 'permission-denied') {
      const permissionError = new FirestorePermissionError({
        path: bikesCollection.path,
        operation: 'list',
      });
      errorEmitter.emit('permission-error', permissionError);
    } else {
        console.error("An unexpected error occurred in getBikes:", error);
    }
    return []; // Return empty array on error
  }
};


export const getRentals = async (): Promise<Rental[]> => {
  // This still uses dummy data.
  return Promise.resolve(DUMMY_RENTALS);
};

export const getUsers = async (): Promise<User[]> => {
  // This still uses dummy data.
  return Promise.resolve(DUMMY_USERS);
};

export const getParkingBays = async (): Promise<ParkingBay[]> => {
  // This still uses dummy data.
  return Promise.resolve(DUMMY_PARKING_BAYS);
};

export const getUserById = async (id: string): Promise<User | undefined> => {
  // This still uses dummy data.
  return Promise.resolve(DUMMY_USERS.find(u => u.id === id));
};

export const getRentalByUserId = async (userId: string): Promise<Rental | undefined> => {
  // This still uses dummy data.
  return Promise.resolve(DUMMY_RENTALS.find(r => r.userId === userId && r.endTime === null));
};

export const getBikeById = async (id: string): Promise<Bike | undefined> => {
  const bikes = await getBikes();
  return bikes.find(b => b.id === id);
};
