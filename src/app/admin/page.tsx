
import { getBikes, getParkingBays, getRentals, getUsers } from "@/lib/data";
import { AdminDashboard } from "./components/AdminDashboard";

export const dynamic = 'force-dynamic';

export default async function AdminPage() {
  // Fetch initial data on the server. The client will then take over with real-time listeners.
  const bikes = await getBikes();
  const rentals = await getRentals();
  const parkingBays = await getParkingBays();
  const users = await getUsers();

  return (
    <AdminDashboard
      bikes={bikes}
      rentals={rentals}
      parkingBays={parkingBays}
      users={users}
    />
  );
}
