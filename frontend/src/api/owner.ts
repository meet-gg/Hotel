import { apiClient } from './client';
import type { ApiResponse, BookingStatus, OwnerBooking } from '../types';

export const ownerApi = {
  listBookings: (params?: { status?: BookingStatus; hotelId?: string }) =>
    apiClient.get<ApiResponse<OwnerBooking[]>>('/owner/bookings', { params }),
};
