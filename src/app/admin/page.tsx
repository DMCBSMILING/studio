import { getBikes, getParkingBays, getRentals, getUsers } from "@/lib/data";
import { AdminDashboard } from "./components/AdminDashboard";

export default async function AdminPage() {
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
