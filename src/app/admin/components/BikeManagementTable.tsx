
"use client";

import { useState } from "react";
import type { Bike } from "@/lib/types";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Lock, PlusCircle, Unlock } from "lucide-react";
import { lockBike } from "../actions";
import { useToast } from "@/hooks/use-toast";
import { AddBikeDialog } from "./AddBikeDialog";

type BikeManagementTableProps = {
  initialBikes: Bike[];
};

export function BikeManagementTable({ initialBikes }: BikeManagementTableProps) {
  const [bikes, setBikes] = useState(initialBikes);
  const [locking, setLocking] = useState<string | null>(null);
  const [isAddBikeOpen, setIsAddBikeOpen] = useState(false);
  const { toast } = useToast();

  const handleLockToggle = async (bikeId: string, currentStatus: Bike['status']) => {
    setLocking(bikeId);
    try {
      // In a real app, the action would also unlock.
      const actionText = currentStatus === 'locked' ? 'Unlocked' : 'Locked';
      
      // We only call a "lock" action for demo purposes
      await lockBike(bikeId);

      setBikes(prevBikes =>
        prevBikes.map(b =>
          b.id === bikeId ? { ...b, status: currentStatus === 'locked' ? 'available' : 'locked' } : b
        )
      );
      toast({
        title: "Success",
        description: `Bike ${bikeId} has been ${actionText.toLowerCase()}.`,
      });
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: `Failed to update bike ${bikeId}.`,
      });
    } finally {
      setLocking(null);
    }
  };
  
  const getStatusVariant = (status: Bike['status']) => {
    switch (status) {
      case 'available': return 'default';
      case 'rented': return 'secondary';
      case 'maintenance': return 'destructive';
      case 'locked': return 'destructive';
      default: return 'outline';
    }
  };

  const onBikeAdded = (newBike: Bike) => {
    setBikes(prevBikes => [newBike, ...prevBikes]);
    setIsAddBikeOpen(false);
  };

  return (
    <>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>E-Bike Fleet</CardTitle>
            <CardDescription>View and manage all e-bikes in the system.</CardDescription>
          </div>
          <Button onClick={() => setIsAddBikeOpen(true)}>
            <PlusCircle className="mr-2 h-4 w-4" />
            Add Bike
          </Button>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Bike ID</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Battery</TableHead>
                <TableHead>Location</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {bikes.map(bike => (
                <TableRow key={bike.id}>
                  <TableCell className="font-medium">{bike.id}</TableCell>
                  <TableCell>
                    <Badge variant={getStatusVariant(bike.status)} className="capitalize">{bike.status}</Badge>
                  </TableCell>
                  <TableCell>{bike.batteryLevel}%</TableCell>
                  <TableCell>{bike.location.lat.toFixed(4)}, {bike.location.lng.toFixed(4)}</TableCell>
                  <TableCell className="text-right">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleLockToggle(bike.id, bike.status)}
                      disabled={locking === bike.id}
                    >
                      {bike.status === 'locked' ? <Unlock className="h-4 w-4" /> : <Lock className="h-4 w-4" />}
                      <span className="sr-only">{bike.status === 'locked' ? 'Unlock' : 'Lock'} Bike</span>
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
      <AddBikeDialog open={isAddBikeOpen} onOpenChange={setIsAddBikeOpen} onBikeAdded={onBikeAdded} />
    </>
  );
}
