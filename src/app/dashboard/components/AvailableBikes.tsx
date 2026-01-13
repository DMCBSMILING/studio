
"use client";

import type { Bike, ParkingBay } from "@/lib/types";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Battery, MapPin } from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";

type AvailableBikesProps = {
  bikes: Bike[];
  parkingBays: ParkingBay[];
};

export function AvailableBikes({ bikes, parkingBays }: AvailableBikesProps) {

  return (
    <div className="grid gap-8">
      <Card>
        <CardHeader>
          <CardTitle>Nearby E-Bikes</CardTitle>
          <CardDescription>Select an e-bike to start your ride.</CardDescription>
        </CardHeader>
        <CardContent>
          <ScrollArea className="h-[500px]">
            <div className="space-y-4">
              {bikes.map(bike => (
                <div key={bike.id} className="flex items-center gap-4 rounded-lg border p-4">
                  <div className="flex-1 space-y-1">
                    <p className="font-medium">{bike.model}</p>
                    <div className="flex items-center text-sm text-muted-foreground">
                      <Battery className="mr-1.5 h-4 w-4 fill-primary text-primary" />
                      {bike.batteryLevel}%
                    </div>
                     <div className="flex items-center text-sm text-muted-foreground">
                      <MapPin className="mr-1.5 h-4 w-4" />
                      Approx. 200m away
                    </div>
                  </div>
                  <Button>Rent</Button>
                </div>
              ))}
            </div>
          </ScrollArea>
        </CardContent>
      </Card>
    </div>
  );
}
