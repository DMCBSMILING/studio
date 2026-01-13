import type { Bike, Rental, User, ParkingBay } from './types';
import { subHours, addHours } from 'date-fns';

const now = new Date();

const users: User[] = [
  { id: 'user-1', name: 'Juan Dela Cruz', avatarUrl: 'https://picsum.photos/seed/1/40/40' },
  { id: 'user-2', name: 'Maria Clara', avatarUrl: 'https://picsum.photos/seed/2/40/40' },
  { id: 'user-3', name: 'Jose Rizal', avatarUrl: 'https://picsum.photos/seed/3/40/40' },
];

const bikes: Bike[] = [
  { id: 'ebike-001', model: 'UrbanGlide X1', location: { lat: 7.0722, lng: 125.6131 }, batteryLevel: 88, status: 'available' },
  { id: 'ebike-002', model: 'CityCruiser C2', location: { lat: 7.0735, lng: 125.6145 }, batteryLevel: 45, status: 'rented' },
  { id: 'ebike-003', model: 'EcoRide E3', location: { lat: 7.0690, lng: 125.6100 }, batteryLevel: 100, status: 'available' },
  { id: 'ebike-004', model: 'UrbanGlide X1', location: { lat: 7.0750, lng: 125.6095 }, batteryLevel: 62, status: 'rented' },
  { id: 'ebike-005', model: 'CityCruiser C2', location: { lat: 7.0711, lng: 125.6112 }, batteryLevel: 95, status: 'available' },
  { id: 'ebike-006', model: 'EcoRide E3', location: { lat: 7.0718, lng: 125.6158 }, batteryLevel: 22, status: 'maintenance' },
  { id: 'ebike-007', model: 'UrbanGlide X1', location: { lat: 7.0688, lng: 125.6122 }, batteryLevel: 76, status: 'available' },
  { id: 'ebike-008', model: 'EcoRide E3', location: { lat: 7.0741, lng: 125.6119 }, batteryLevel: 51, status: 'rented' },
];

const rentals: Rental[] = [
  { id: 'rental-1', bikeId: 'ebike-002', userId: 'user-1', startTime: subHours(now, 2).toISOString(), expectedEndTime: addHours(subHours(now, 2), 1).toISOString(), endTime: null, cost: null },
  { id: 'rental-2', bikeId: 'ebike-004', userId: 'user-2', startTime: subHours(now, 0.5).toISOString(), expectedEndTime: addHours(now, 0.5).toISOString(), endTime: null, cost: null },
  // This one is overdue for the AI to detect
  { id: 'rental-3', bikeId: 'ebike-008', userId: 'user-3', startTime: subHours(now, 4).toISOString(), expectedEndTime: subHours(now, 2).toISOString(), endTime: null, cost: null },
];

const parkingBays: ParkingBay[] = [
    { id: 'bay-1', name: 'SM Lanang Premier Bay', location: { lat: 7.0936, lng: 125.6311 }, capacity: 20, currentBikes: 8 },
    { id: 'bay-2', name: 'Ateneo de Davao Bay', location: { lat: 7.0722, lng: 125.6131 }, capacity: 15, currentBikes: 5 },
    { id: 'bay-3', name: 'People\'s Park Bay', location: { lat: 7.0655, lng: 125.6086 }, capacity: 25, currentBikes: 12 },
];

// Simulate a database with async functions
export const getBikes = async (): Promise<Bike[]> => Promise.resolve(bikes);
export const getRentals = async (): Promise<Rental[]> => Promise.resolve(rentals);
export const getUsers = async (): Promise<User[]> => Promise.resolve(users);
export const getParkingBays = async (): Promise<ParkingBay[]> => Promise.resolve(parkingBays);
export const getUserById = async (id: string): Promise<User | undefined> => Promise.resolve(users.find(u => u.id === id));
export const getRentalByUserId = async (userId: string): Promise<Rental | undefined> => Promise.resolve(rentals.find(r => r.userId === userId && r.endTime === null));
export const getBikeById = async (id: string): Promise<Bike | undefined> => Promise.resolve(bikes.find(b => b.id === id));
