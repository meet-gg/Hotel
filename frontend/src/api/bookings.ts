import { apiClient } from './client';
import type { ApiResponse, Booking, BookingStatus } from '../types';

export interface CreateBookingPayload {
  roomId: string;
  checkInDate: string;
  checkOutDate: string;
  guests: number;
}

export const bookingsApi = {
  create: (data: CreateBookingPayload) => apiClient.post<ApiResponse<Booking>>('/bookings', data),
  list: (status?: BookingStatus) =>
    apiClient.get<ApiResponse<Booking[]>>('/bookings', {
      params: status ? { status } : {},
    }),
  cancel: (bookingId: string) =>
    apiClient.put<ApiResponse<{ id: string; status: BookingStatus; cancelledAt: string }>>(
      `/bookings/${bookingId}/cancel`,
    ),
};
