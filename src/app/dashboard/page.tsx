
import { getBikeById, getBikes, getParkingBays, getRentalByUserId } from "@/lib/data";
import { UserDashboard } from "./components/UserDashboard";

export const dynamic = 'force-dynamic';

export default async function DashboardPage() {
  const activeRental = await getRentalByUserId('user-1');
  const availableBikes = await getBikes();
  const parkingBays = await getParkingBays();
  
  let rentedBike = null;
  if (activeRental) {
    // In a real app with a real DB, you would fetch the specific bike.
    // For now, we find it from the list of all bikes.
    const allBikes = await getBikes();
    rentedBike = allBikes.find(b => b.id === activeRental.bikeId) ?? null;
  }
  
  return (
    <UserDashboard
      activeRental={activeRental}
      rentedBike={rentedBike}
      availableBikes={availableBikes.filter(b => b.status === 'available')}
      parkingBays={parkingBays}
    />
  );
}
