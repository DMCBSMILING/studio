import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"
import { differenceInHours, formatDistanceToNowStrict } from 'date-fns';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatCurrency(amount: number) {
  return new Intl.NumberFormat('en-PH', {
    style: 'currency',
    currency: 'PHP',
  }).format(amount);
}

export function calculateRentalCost(startTime: string | Date): number {
  const start = new Date(startTime);
  const now = new Date();
  const hours = differenceInHours(now, start, { roundingMethod: 'ceil' });

  if (hours <= 1) {
    return 120;
  }
  
  const subsequentHours = hours - 1;
  return 120 + subsequentHours * 50;
}

export function formatRentalDuration(startTime: string | Date): string {
  const start = new Date(startTime);
  return formatDistanceToNowStrict(start, {
    addSuffix: false,
  });
}
