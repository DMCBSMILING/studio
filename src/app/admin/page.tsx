
'use client';

import { useState, useEffect } from 'react';
import { AdminDashboard } from "./components/AdminDashboard";
import { Skeleton } from '@/components/ui/skeleton';

export default function AdminPage() {
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  if (!isClient) {
    // Render a skeleton loading state on the server and initial client render
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-64" />
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <Skeleton className="h-28" />
            <Skeleton className="h-28" />
            <Skeleton className="h-28" />
            <Skeleton className="h-28" />
        </div>
        <Skeleton className="h-96" />
      </div>
    );
  }

  // Data fetching is now handled client-side with real-time listeners in the dashboard.
  return (
    <AdminDashboard />
  );
}
