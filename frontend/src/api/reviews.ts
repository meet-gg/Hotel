import { apiClient } from './client';
import type { ApiResponse, Review } from '../types';

export interface CreateReviewPayload {
  bookingId: string;
  rating: number;
  comment: string;
}

export const reviewsApi = {
  create: (data: CreateReviewPayload) => apiClient.post<ApiResponse<Review>>('/reviews', data),
};
