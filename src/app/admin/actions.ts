
"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { collection, doc, addDoc, getDocs, writeBatch } from 'firebase/firestore';

import { detectOverdueBikes } from "@/ai/flows/overdue-bike-detection";
import { getRentals } from "@/lib/data";
import { db } from '@/firebase/config';
import { DUMMY_BIKES } from '@/lib/data';
import { Bike } from "@/lib/types";
import { errorEmitter } from "@/firebase/error-emitter";
import { FirestorePermissionError } from "@/firebase/errors";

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

export async function seedBikes() {
  if (!db) {
    return { success: false, error: "Firestore is not initialized." };
  }
  const bikesRef = collection(db, 'bikes');

  try {
    const existingBikes = await getDocs(bikesRef);
    if (!existingBikes.empty) {
        return { success: true, count: 0, message: "Database already seeded." };
    }

    const batch = writeBatch(db);
    DUMMY_BIKES.forEach((bike) => {
        const newBikeRef = doc(bikesRef);
        batch.set(newBikeRef, bike);
    });
    await batch.commit();
    
    revalidatePath("/admin");
    return { success: true, count: DUMMY_BIKES.length };

  } catch (error: any) {
    if (error.code === 'permission-denied') {
        const permissionError = new FirestorePermissionError({
            path: bikesRef.path,
            operation: 'create',
        });
        errorEmitter.emit('permission-error', permissionError);
        return { success: false, error: permissionError.message };
    }
    console.error("An unexpected error occurred during seeding:", error);
    return { success: false, error: "Failed to seed database due to an unexpected error. " + error.message };
  }
}

export async function addBikeAction(bikeData: Omit<Bike, 'id'>) {
    if (!db) {
        return { success: false, error: "Firestore is not initialized." };
    }
    const bikesRef = collection(db, 'bikes');

    try {
        const newDocRef = await addDoc(bikesRef, bikeData);
        revalidatePath('/admin');
        return { success: true, newBike: { id: newDocRef.id, ...bikeData } };
    } catch (error: any) {
       if (error.code === 'permission-denied') {
            const permissionError = new FirestorePermissionError({
                path: bikesRef.path,
                operation: 'create',
                requestResourceData: bikeData,
            });
            errorEmitter.emit('permission-error', permissionError);
            return { success: false, error: permissionError.message };
        }
        console.error("Error adding bike:", error);
        return { success: false, error: "Failed to add bike due to an unexpected error." };
    }
}
