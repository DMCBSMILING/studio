
"use client";

import { useEffect, useState } from "react";
import type { Bike } from "@/lib/types";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Lock, Unlock, PlusCircle } from "lucide-react";
import { seedBikes } from "../actions";
import { useToast } from "@/hooks/use-toast";
import { ref, update, type DatabaseReference } from "firebase/database";
import { useDatabase, useUser } from "@/firebase";
import { useCollection } from "@/firebase/firestore/use-collection";
import { Skeleton } from "@/components/ui/skeleton";
import { AddBikeDialog } from "./AddBikeDialog";

type BikeManagementTableProps = {
  bikesRef: DatabaseReference | null;
};

export function BikeManagementTable({ bikesRef }: BikeManagementTableProps) {
  const rtdb = useDatabase();
  const { user, loading: userLoading } = useUser();
  const { data: bikes, loading: isLoading } = useCollection<Bike>(bikesRef);
  
  const [locking, setLocking] = useState<string | null>(null);
  const { toast } = useToast();
  const [isAddBikeDialogOpen, setAddBikeDialogOpen] = useState(false);

  useEffect(() => {
    // If the ref is ready (meaning user is authenticated), but the collection is not loading and is empty, seed it.
    if (bikesRef && !isLoading && !userLoading && user && (!bikes || bikes.length === 0)) {
      seedBikes().then((result) => {
        if (result.success && result.count) {
          toast({
            title: "Database Seeded",
            description: `${result.count} bikes have been added to the fleet.`,
          });
        } else if (result.error) {
            toast({
                variant: 'destructive',
                title: 'Seeding Failed',
                description: result.error || 'Could not add initial bikes to the database.'
            })
        }
      });
    }
  }, [isLoading, bikes, toast, bikesRef, user, userLoading]);


  const handleLockToggle = async (bikeId: string, currentStatus: Bike['status']) => {
    if (!rtdb) return;
    setLocking(bikeId);
    try {
      const newStatus = currentStatus === 'locked' ? 'available' : 'locked';
      const actionText = currentStatus === 'locked' ? 'Unlocked' : 'Locked';
      
      const bikeUpdates: { [key: string]: any } = {};
      bikeUpdates[`/bikes/${bikeId}/status`] = newStatus;
      await update(ref(rtdb), bikeUpdates);

      toast({
        title: "Success",
        description: `Bike has been ${actionText.toLowerCase()}.`,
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

  return (
    <>
      <AddBikeDialog
        isOpen={isAddBikeDialogOpen}
        setIsOpen={setAddBikeDialogOpen}
      />
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>E-Bike Fleet</CardTitle>
            <CardDescription>View and manage all e-bikes in the system.</CardDescription>
          </div>
          <Button size="sm" onClick={() => setAddBikeDialogOpen(true)}>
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
              {isLoading || userLoading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <TableRow key={i}>
                    <TableCell><Skeleton className="h-5 w-24" /></TableCell>
                    <TableCell><Skeleton className="h-5 w-16" /></TableCell>
                    <TableCell><Skeleton className="h-5 w-8" /></TableCell>
                    <TableCell><Skeleton className="h-5 w-28" /></TableCell>
                    <TableCell className="text-right"><Skeleton className="h-8 w-8 inline-block" /></TableCell>
                  </TableRow>
                ))
              ) : bikes?.map(bike => (
                <TableRow key={bike.id}>
                  <TableCell className="font-medium">{bike.model} ({bike.id.substring(0,6)})</TableCell>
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
                      disabled={locking === bike.id || (bike.status !== 'locked' && bike.status !== 'available')}
                    >
                      {bike.status === 'locked' ? <Unlock className="h-4 w-4" /> : <Lock className="h-4 w-4" />}
                      <span className="sr-only">{bike.status === 'locked' ? 'Unlock' : 'Lock'} Bike</span>
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
            {(!isLoading && !userLoading && (!bikes || bikes.length === 0)) && (
                <div className="text-center py-10 text-muted-foreground">
                    No bikes in the fleet. Click "Add Bike" or wait for automatic seeding.
                </div>
            )}
        </CardContent>
      </Card>
    </>
  );
}
