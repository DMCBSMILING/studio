"use server";

import { addDoc, collection } from "firebase/firestore";
import { revalidatePath } from "next/cache";
import { z } from "zod";

import { detectOverdueBikes } from "@/ai/flows/overdue-bike-detection";
import { initializeFirebase } from "@/firebase";
import { errorEmitter } from "@/firebase/error-emitter";
import {
  FirestorePermissionError,
  type SecurityRuleContext,
} from "@/firebase/errors";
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

const AddBikeSchema = z.object({
  model: z.string().min(3, "Model must be at least 3 characters."),
  lat: z.coerce.number().min(-90).max(90),
  lng: z.coerce.number().min(-180).max(180),
  batteryLevel: z.coerce.number().min(0).max(100),
  status: z.enum(["available", "rented", "maintenance", "locked"]),
});

export async function addBikeAction(formData: FormData) {
  const data = Object.fromEntries(formData);
  const parsed = AddBikeSchema.safeParse(data);

  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.flatten().fieldErrors,
    };
  }

  const { model, lat, lng, batteryLevel, status } = parsed.data;

  const newBike = {
    model,
    location: { lat, lng },
    batteryLevel,
    status,
  };

  const bikesCollection = collection(firestore, "bikes");
  
  addDoc(bikesCollection, newBike).then(docRef => {
    revalidatePath("/admin");
    revalidatePath("/dashboard");
    // Not returning the new bike here to the client action, 
    // as it's not strictly necessary for the current UI.
  }).catch(error => {
    if (error.code === 'permission-denied') {
        const permissionError = new FirestorePermissionError({
          path: bikesCollection.path,
          operation: 'create',
          requestResourceData: newBike
        } satisfies SecurityRuleContext);
        errorEmitter.emit('permission-error', permissionError);
    }
  });

  // Since we are not awaiting, we can't return the docRef.id here.
  // The UI will optimistically update or rely on revalidation.
  // We return a success message assuming the write will eventually succeed,
  // and the error handler will catch permissions issues.
  return { success: true };
}
