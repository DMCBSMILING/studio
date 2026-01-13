"use client";

import { useState, useEffect } from "react";
import type { Bike, ParkingBay, Rental } from "@/lib/types";
import { calculateRentalCost, formatCurrency, formatRentalDuration } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Clock, Battery, Tag, Pin } from "lucide-react";
import { BikeMap } from "@/components/common/BikeMap";

type RentalInfoProps = {
  rental: Rental;
  bike: Bike;
  parkingBays: ParkingBay[];
};

export function RentalInfo({ rental, bike, parkingBays }: RentalInfoProps) {
  const [duration, setDuration] = useState(formatRentalDuration(rental.startTime));
  const [cost, setCost] = useState(calculateRentalCost(rental.startTime));

  useEffect(() => {
    const timer = setInterval(() => {
      setDuration(formatRentalDuration(rental.startTime));
      setCost(calculateRentalCost(rental.startTime));
    }, 1000);
    return () => clearInterval(timer);
  }, [rental.startTime]);

  return (
    <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
      <div className="lg:col-span-2 grid auto-rows-min gap-8">
        <Card className="flex-1">
          <CardHeader>
            <CardTitle>Rental Details</CardTitle>
            <CardDescription>E-Bike: {bike.model} ({bike.id})</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4">
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div className="flex items-center gap-2">
                <Clock className="h-5 w-5 text-primary" />
                <div>
                  <p className="font-medium">Duration</p>
                  <p className="text-muted-foreground">{duration}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Tag className="h-5 w-5 text-primary" />
                <div>
                  <p className="font-medium">Current Cost</p>
                  <p className="font-semibold text-lg text-accent-foreground">{formatCurrency(cost)}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Battery className="h-5 w-5 text-primary" />
                <div>
                  <p className="font-medium">Battery</p>
                  <p className="text-muted-foreground">{bike.batteryLevel}%</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Pin className="h-5 w-5 text-primary" />
                <div>
                  <p className="font-medium">Current Location</p>
                  <p className="text-muted-foreground">{bike.location.lat.toFixed(4)}, {bike.location.lng.toFixed(4)}</p>
                </div>
              </div>
            </div>
            <Button size="lg" className="w-full bg-accent hover:bg-accent/90 text-accent-foreground">End Ride & Pay</Button>
             <p className="text-xs text-center text-muted-foreground pt-2">
                First hour: ₱120. Subsequent hours: ₱50/hr.
             </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Nearest Parking Bays</CardTitle>
            <CardDescription>Park your e-bike at one of these designated locations.</CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="space-y-3">
              {parkingBays.slice(0, 3).map(bay => (
                <li key={bay.id} className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">{bay.name}</p>
                    <p className="text-sm text-muted-foreground">{bay.currentBikes} / {bay.capacity} bikes</p>
                  </div>
                  <Button variant="outline" size="sm">Navigate</Button>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </div>

      <div className="lg:col-span-1 min-h-[400px] md:min-h-0">
        <BikeMap
          bikes={[bike]}
          parkingBays={parkingBays}
          initialCenter={bike.location}
          initialZoom={15}
        />
      </div>
    </div>
  );
}
