
"use client";

import { useState, useEffect } from "react";
import type { Bike, ParkingBay, Rental, User } from "@/lib/types";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Bike as BikeIcon, Users, MapPin, AlertTriangle } from 'lucide-react';
import { StatCard } from "@/components/common/StatCard";
import { BikeManagementTable } from "./BikeManagementTable";
import { OverdueBikesDetector } from "./OverdueBikesDetector";

type AdminDashboardProps = {
  bikes: Bike[];
  rentals: Rental[];
  parkingBays: ParkingBay[];
  users: User[];
};

export function AdminDashboard({ bikes: initialBikes, rentals, parkingBays, users }: AdminDashboardProps) {
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  const stats = {
    totalBikes: initialBikes.length,
    available: initialBikes.filter(b => b.status === 'available').length,
    rented: initialBikes.filter(b => b.status === 'rented').length,
    maintenance: initialBikes.filter(b => b.status === 'maintenance' || b.status === 'locked').length,
  };
  
  if (!isClient) {
    // Render a loading state or null on the server to avoid hydration mismatch
    return null;
  }

  return (
    <Tabs defaultValue="overview" className="space-y-4">
      <TabsList>
        <TabsTrigger value="overview">Overview</TabsTrigger>
        <TabsTrigger value="management">Bike Management</TabsTrigger>
        <TabsTrigger value="ai-detector">Overdue Detector (AI)</TabsTrigger>
      </TabsList>

      <TabsContent value="overview" className="space-y-4">
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <StatCard title="Total Bikes" value={stats.totalBikes} icon={BikeIcon} />
            <StatCard title="Available" value={stats.available} icon={BikeIcon} description="Ready for rent" color="text-green-500" />
            <StatCard title="Rented Out" value={stats.rented} icon={Users} description="Currently in use" />
            <StatCard title="Issues / Locked" value={stats.maintenance} icon={AlertTriangle} description="Maintenance or locked" color="text-red-500" />
        </div>
      </TabsContent>

      <TabsContent value="management" className="space-y-4">
        <BikeManagementTable initialBikes={initialBikes} />
      </TabsContent>

      <TabsContent value="ai-detector" className="space-y-4">
        <OverdueBikesDetector />
      </TabsContent>
    </Tabs>
  );
}
