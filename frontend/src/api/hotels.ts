import { apiClient } from './client';
import type { ApiResponse, Hotel, HotelDetail, HotelFilters, Room } from '../types';

export interface CreateHotelPayload {
  name: string;
  description?: string;
  city: string;
  country: string;
  amenities?: string[];
}

export interface CreateRoomPayload {
  roomNumber: string;
  roomType: string;
  pricePerNight: number;
  maxOccupancy: number;
}

export const hotelsApi = {
  list: (filters?: HotelFilters) =>
    apiClient.get<ApiResponse<Hotel[]>>('/hotels', { params: filters }),
  getById: (hotelId: string) => apiClient.get<ApiResponse<HotelDetail>>(`/hotels/${hotelId}`),
  create: (data: CreateHotelPayload) => apiClient.post<ApiResponse<Hotel>>('/hotels', data),
  update: (hotelId: string, data: Partial<CreateHotelPayload>) =>
    apiClient.put<ApiResponse<Hotel>>(`/hotels/${hotelId}`, data),
  delete: (hotelId: string) =>
    apiClient.delete<ApiResponse<{ id: string; deleted: boolean }>>(`/hotels/${hotelId}`),
  createRoom: (hotelId: string, data: CreateRoomPayload) =>
    apiClient.post<ApiResponse<Room>>(`/hotels/${hotelId}/rooms`, data),
  updateRoom: (hotelId: string, roomId: string, data: Partial<CreateRoomPayload>) =>
    apiClient.put<ApiResponse<Room>>(`/hotels/${hotelId}/rooms/${roomId}`, data),
  deleteRoom: (hotelId: string, roomId: string) =>
    apiClient.delete<ApiResponse<{ id: string; deleted: boolean }>>(`/hotels/${hotelId}/rooms/${roomId}`),
};
