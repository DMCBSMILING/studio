
"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { collection, getDocs, writeBatch, doc, addDoc } from 'firebase/firestore';

import { detectOverdueBikes } from "@/ai/flows/overdue-bike-detection";
import { getRentals } from "@/lib/data";
import { db } from '@/firebase/config';
import { DUMMY_BIKES } from '@/lib/data';
import { errorEmitter } from "@/firebase/error-emitter";
import { FirestorePermissionError } from "@/firebase/errors";
import { Bike } from "@/lib/types";

export async function runOverdueBikeDetection() {
  const rentals = await getRentals();
  const ongoingRentals = rentals.filter((r) => r.endTime === null);

  if (ongoingRentals.length === 0) {
    return {
      overdueBikes: [],
      reasoning: "No ongoing rentals to analyze.",
    };
  }

  try {
    const result = await detectOverdueBikes({
      rentalData: JSON.stringify(ongoingRentals, null, 2),
    });
    return result;
  } catch (error) {
    console.error("Error in AI flow:", error);
    throw new Error("Failed to run overdue bike detection.");
  }
}

export async function lockBike(bikeId: string) {
  // In a real application, this would update the database and send a command to the bike's IoT module.
  // For this demo, we'll just log the action and simulate a success response.
  console.log(`Lock command sent to bike: ${bikeId}`);

  // Simulate network delay
  await new Promise((resolve) => setTimeout(resolve, 500));

  return { success: true, bikeId };
}

export async function seedBikes() {
  if (!db) {
    return { success: false, error: "Firestore is not initialized." };
  }
  const bikesCollection = collection(db, 'bikes');

  try {
    const snapshot = await getDocs(bikesCollection);
    if (!snapshot.empty) {
      return { success: true, message: "Database already seeded." };
    }

    console.log("Bikes collection is empty, seeding with dummy data...");
    const batch = writeBatch(db);
    DUMMY_BIKES.forEach(bike => {
      const docRef = doc(bikesCollection); 
      batch.set(docRef, bike);
    });
    
    await batch.commit();
    console.log(`Successfully seeded ${DUMMY_BIKES.length} bikes.`);
    
    revalidatePath("/admin");
    return { success: true, count: DUMMY_BIKES.length };

  } catch (error: any) {
     if (error.code === 'permission-denied') {
      const permissionError = new FirestorePermissionError({
        path: 'bikes',
        operation: 'write', 
        requestResourceData: DUMMY_BIKES,
      });
      errorEmitter.emit('permission-error', permissionError);
      // We still return an error message to be displayed in the toast
      return { success: false, error: "Firestore permission denied. Could not seed database." };
    }
    console.error("An unexpected error occurred during seeding:", error);
    return { success: false, error: "Failed to seed database due to an unexpected error." };
  }
}

export async function addBikeAction(bikeData: Omit<Bike, 'id'>) {
    if (!db) {
        return { success: false, error: "Firestore is not initialized." };
    }
    const bikesCollection = collection(db, 'bikes');

    try {
        const docRef = await addDoc(bikesCollection, bikeData);
        revalidatePath('/admin');
        return { success: true, newBike: { id: docRef.id, ...bikeData } };
    } catch (error: any) {
        if (error.code === 'permission-denied') {
            const permissionError = new FirestorePermissionError({
                path: bikesCollection.path,
                operation: 'create',
                requestResourceData: bikeData,
            });
            errorEmitter.emit('permission-error', permissionError);
            return { success: false, error: "Firestore permission denied. Could not add bike." };
        }
        console.error("Error adding bike:", error);
        return { success: false, error: "Failed to add bike due to an unexpected error." };
    }
}
