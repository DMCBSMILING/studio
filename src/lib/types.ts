export type Bike = {
  id: string;
  model: string;
  location: { lat: number; lng: number };
  batteryLevel: number;
  status: 'available' | 'rented' | 'maintenance' | 'locked';
};

export type Rental = {
  id: string;
  bikeId: string;
  userId: string;
  startTime: string;
  expectedEndTime: string;
  endTime: string | null;
  cost: number | null;
};

export type User = {
  id:string;
  name: string;
  avatarUrl: string;
};

export type ParkingBay = {
  id: string;
  name: string;
  location: { lat: number; lng: number };
  capacity: number;
  currentBikes: number;
};
