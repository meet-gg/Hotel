import axios from 'axios';

const BASE_URL = import.meta.env.VITE_API_BASE_URL ?? '/api';

const ERROR_MESSAGES: Record<string, string> = {
  ALREADY_CANCELLED: 'This booking has already been cancelled.',
  ALREADY_REVIEWED: 'A review has already been submitted for this stay.',
  BOOKING_NOT_ELIGIBLE: 'This booking is not eligible for a review yet.',
  CANCELLATION_DEADLINE_PASSED:
    'Bookings can only be cancelled at least 24 hours before check-in.',
  EMAIL_ALREADY_EXISTS: 'An account with this email already exists.',
  FORBIDDEN: 'You do not have permission to perform this action.',
  HOTEL_NOT_FOUND: 'The requested hotel could not be found.',
  HOTEL_HAS_BOOKINGS: 'This hotel cannot be deleted because bookings already exist for it.',
  INVALID_CAPACITY: 'Guest count exceeds the room occupancy limit.',
  INVALID_CREDENTIALS: 'The email or password you entered is incorrect.',
  INVALID_DATES: 'Please choose valid future check-in and check-out dates.',
  INVALID_REQUEST: 'Please review the form details and try again.',
  ROOM_ALREADY_EXISTS: 'A room with that number already exists in this hotel.',
  ROOM_HAS_BOOKINGS: 'This room cannot be deleted because bookings already exist for it.',
  ROOM_NOT_AVAILABLE: 'That room is unavailable for the selected dates.',
  ROOM_NOT_FOUND: 'The selected room could not be found.',
  UNAUTHORIZED: 'Please sign in to continue.',
};

export const apiClient = axios.create({
  baseURL: BASE_URL,
  withCredentials: true,
});

export function setAuthToken(token: string | null) {
  if (token) {
    apiClient.defaults.headers.common.Authorization = `Bearer ${token}`;
  } else {
    delete apiClient.defaults.headers.common.Authorization;
  }
}

function humanizeErrorCode(code: string) {
  return code
    .toLowerCase()
    .split('_')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}

export function getApiErrorMessage(
  error: unknown,
  fallback = 'Something went wrong. Please try again.',
) {
  if (axios.isAxiosError(error)) {
    const apiError = error.response?.data?.error;

    if (typeof apiError === 'string' && apiError.length > 0) {
      return ERROR_MESSAGES[apiError] ?? humanizeErrorCode(apiError);
    }

    if (typeof error.message === 'string' && error.message.length > 0) {
      return error.message;
    }
  }

  if (error instanceof Error && error.message.length > 0) {
    return error.message;
  }

  return fallback;
}
