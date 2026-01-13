
import { AdminDashboard } from "./components/AdminDashboard";

export const dynamic = 'force-dynamic';

export default async function AdminPage() {
  // Data fetching is now handled client-side with real-time listeners in the dashboard.
  return (
    <AdminDashboard />
  );
}
