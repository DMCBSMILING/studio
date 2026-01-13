"use client";

import type { Bike, ParkingBay, Rental } from "@/lib/types";
import { RentalInfo } from "./RentalInfo";
import { AvailableBikes } from "./AvailableBikes";
import { PageHeader } from "@/components/common/PageHeader";

type UserDashboardProps = {
  activeRental: Rental | undefined;
  rentedBike: Bike | null;
  availableBikes: Bike[];
  parkingBays: ParkingBay[];
};

export function UserDashboard({ activeRental, rentedBike, availableBikes, parkingBays }: UserDashboardProps) {
  return (
    <>
      <PageHeader
        title={activeRental ? "Your Active Rental" : "Find a Ride"}
        description={activeRental ? "Manage your ongoing e-bike rental." : "Find an e-bike near you and start your journey."}
      />
      {activeRental && rentedBike ? (
        <RentalInfo rental={activeRental} bike={rentedBike} parkingBays={parkingBays} />
      ) : (
        <AvailableBikes bikes={availableBikes} parkingBays={parkingBays} />
      )}
    </>
  );
}
