
"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { detectOverdueBikes } from "@/ai/flows/overdue-bike-detection";
import { initializeFirebase } from "@/firebase";
import { getRentals } from "@/lib/data";
import { addDoc, collection } from "firebase/firestore";
import type { Bike } from "@/lib/types";
import { errorEmitter } from "@/firebase/error-emitter";
import { FirestorePermissionError } from "@/firebase/errors";

const { db: firestore } = initializeFirebase();

const AddBikeSchema = z.object({
  model: z.string().min(3, "Model must be at least 3 characters."),
  lat: z.coerce.number().min(-90, "Invalid latitude").max(90, "Invalid latitude"),
  lng: z.coerce.number().min(-180, "Invalid longitude").max(180, "Invalid longitude"),
  batteryLevel: z.coerce.number().min(0).max(100, "Battery must be between 0 and 100"),
  status: z.enum(["available", "rented", "maintenance", "locked"]),
});


export async function addBikeAction(formData: FormData) {
  const data = Object.fromEntries(formData.entries());
  const validatedFields = AddBikeSchema.safeParse(data);

  if (!validatedFields.success) {
    return {
      success: false,
      error: "Invalid data provided.",
      fieldErrors: validatedFields.error.flatten().fieldErrors,
    };
  }
  
  if (!firestore) {
    return { success: false, error: "Database not available." };
  }

  const { model, lat, lng, batteryLevel, status } = validatedFields.data;

  const bikeData = {
    model,
    location: { lat, lng },
    batteryLevel,
    status,
  };

  try {
    const bikesCollection = collection(firestore, 'bikes');
    const docRef = await addDoc(bikesCollection, bikeData);

    const newBike = {
      id: docRef.id,
      ...bikeData
    } as Bike;

    revalidatePath("/admin");
    return { success: true, newBike };
  } catch (error: any) {
    if (error.code === 'permission-denied') {
      const permissionError = new FirestorePermissionError({
        path: 'bikes',
        operation: 'create',
        requestResourceData: bikeData
      });
      errorEmitter.emit('permission-error', permissionError);
    } else {
        console.error("Error adding bike:", error);
    }
    return { success: false, error: "Failed to add bike." };
  }
}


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
