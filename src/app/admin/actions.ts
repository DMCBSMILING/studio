
"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { ref, get, set, push } from 'firebase/database';

import { detectOverdueBikes } from "@/ai/flows/overdue-bike-detection";
import { getRentals } from "@/lib/data";
import { rtdb } from '@/firebase/config';
import { DUMMY_BIKES } from '@/lib/data';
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
  if (!rtdb) {
    return { success: false, error: "Realtime Database is not initialized." };
  }
  const bikesRef = ref(rtdb, 'bikes');

  try {
    // This will create the initial set of bikes.
    // In a real app, you'd want more robust logic to prevent overwriting.
    const bikesToSeed: { [key: string]: Omit<Bike, 'id'> } = {};
    DUMMY_BIKES.forEach((bike) => {
        // A push key is a good way to generate a unique ID
        const newBikeRef = push(bikesRef);
        if (newBikeRef.key) {
            bikesToSeed[newBikeRef.key] = bike;
        }
    });

    await set(bikesRef, bikesToSeed);
    
    revalidatePath("/admin");
    return { success: true, count: DUMMY_BIKES.length };

  } catch (error: any) {
    console.error("An unexpected error occurred during seeding:", error);
    return { success: false, error: "Failed to seed database due to an unexpected error. " + error.message };
  }
}

export async function addBikeAction(bikeData: Omit<Bike, 'id'>) {
    if (!rtdb) {
        return { success: false, error: "Realtime Database is not initialized." };
    }
    const bikesRef = ref(rtdb, 'bikes');

    try {
        const newBikeRef = push(bikesRef);
        await set(newBikeRef, bikeData);
        const newBikeId = newBikeRef.key;

        revalidatePath('/admin');
        // Return the full bike object including the new ID
        return { success: true, newBike: { id: newBikeId, ...bikeData } };
    } catch (error: any) {
        console.error("Error adding bike:", error);
        return { success: false, error: "Failed to add bike due to an unexpected error." };
    }
}
