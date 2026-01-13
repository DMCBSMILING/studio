
"use client";

import { APIProvider, Map, AdvancedMarker } from '@vis.gl/react-google-maps';
import { Card, CardContent } from '@/components/ui/card';
import { AlertCircle, ExternalLink } from 'lucide-react';
import type { Bike, ParkingBay } from '@/lib/types';
import { BikeIcon } from '../icons/BikeIcon';
import { ParkingIcon } from '../icons/ParkingIcon';
import { Button } from '../ui/button';

type BikeMapProps = {
  bikes: Bike[];
  parkingBays: ParkingBay[];
  initialCenter: { lat: number; lng: number };
  initialZoom: number;
};

const MAP_ID = 'davao_ebike_map';

export function BikeMap({ bikes, parkingBays, initialCenter, initialZoom }: BikeMapProps) {
  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;

  if (!apiKey || apiKey === 'YOUR_API_KEY_HERE') {
    return (
      <Card className="h-full w-full flex items-center justify-center bg-muted/20">
        <CardContent className="text-center p-6">
          <AlertCircle className="mx-auto h-12 w-12 text-destructive" />
          <h3 className="mt-4 text-lg font-semibold">Google Maps API Key is Missing</h3>
          <p className="mt-2 max-w-md mx-auto text-sm text-muted-foreground">
            To display the map, you need a valid Google Maps API key. Please add it to your `.env.local` file as `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY`.
          </p>
           <a href="https://console.cloud.google.com/google/maps-apis/credentials" target="_blank" rel="noopener noreferrer">
             <Button variant="link" className="mt-4">
                Get Your API Key from Google Cloud Console
                <ExternalLink className="ml-2 h-4 w-4" />
             </Button>
            </a>
        </CardContent>
      </Card>
    );
  }

  const getBikeColor = (status: Bike['status']) => {
    switch (status) {
        case 'available': return '#22c55e'; // green-500
        case 'rented': return '#f97316'; // orange-500
        case 'maintenance':
        case 'locked':
            return '#ef4444'; // red-500
        default: return '#64748b'; // slate-500
    }
  }

  return (
    <Card className="h-full w-full overflow-hidden">
      <APIProvider 
        apiKey={apiKey}
        onLoad={() => console.log('Maps API loaded.')}
        >
        <Map
          defaultCenter={initialCenter}
          defaultZoom={initialZoom}
          mapId={MAP_ID}
          gestureHandling={'greedy'}
          disableDefaultUI={true}
          className="h-full w-full"
        >
          {bikes.map(bike => (
            <AdvancedMarker key={bike.id} position={bike.location} title={`Bike: ${bike.id}`}>
              <BikeIcon color={getBikeColor(bike.status)} />
            </AdvancedMarker>
          ))}
          {parkingBays.map(bay => (
             <AdvancedMarker key={bay.id} position={bay.location} title={`Parking: ${bay.name}`}>
              <ParkingIcon />
            </AdvancedMarker>
          ))}
        </Map>
      </APIProvider>
    </Card>
  );
}
