import { getBikeById, getBikes, getParkingBays, getRentalByUserId } from "@/lib/data";
import { UserDashboard } from "./components/UserDashboard";

export default async function DashboardPage() {
  const activeRental = await getRentalByUserId('user-1');
  const availableBikes = await getBikes();
  const parkingBays = await getParkingBays();
  
  let rentedBike = null;
  if (activeRental) {
    rentedBike = await getBikeById(activeRental.bikeId);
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
