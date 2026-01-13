
"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { detectOverdueBikes } from "@/ai/flows/overdue-bike-detection";
import { initializeFirebase } from "@/firebase";
import { getRentals } from "@/lib/data";

const { db: firestore } = initializeFirebase();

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
