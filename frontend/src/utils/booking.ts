import type { Booking } from '../types';

const ONE_DAY_IN_MS = 1000 * 60 * 60 * 24;

function parseDate(date: string) {
  return new Date(`${date}T00:00:00`);
}

export function isBookingCancellable(booking: Booking) {
  if (booking.status !== 'confirmed') {
    return false;
  }

  return parseDate(booking.checkInDate).getTime() - Date.now() > ONE_DAY_IN_MS;
}

export function isBookingReviewable(booking: Booking) {
  return booking.status === 'confirmed' && parseDate(booking.checkOutDate).getTime() < Date.now();
}
