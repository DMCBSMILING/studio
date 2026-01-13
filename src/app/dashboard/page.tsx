
import { getBikes, getParkingBays, getRentalByUserId } from "@/lib/data";
import { UserDashboard } from "./components/UserDashboard";

export const dynamic = 'force-dynamic';

export default async function DashboardPage() {
  const activeRental = await getRentalByUserId('user-1');
  const allBikes = await getBikes();
  const parkingBays = await getParkingBays();
  
  let rentedBike = null;
  if (activeRental) {
    rentedBike = allBikes.find(b => b.id === activeRental.bikeId) ?? null;
  }
  
  const availableBikes = allBikes.filter(b => b.status === 'available');

  return (
    <UserDashboard
      activeRental={activeRental}
      rentedBike={rentedBike}
      availableBikes={availableBikes}
      parkingBays={parkingBays}
    />
  );
}
