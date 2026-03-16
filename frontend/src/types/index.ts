export type Role = 'customer' | 'owner';
export type BookingStatus = 'confirmed' | 'cancelled';

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  phone?: string | null;
}

export interface AuthState {
  user: User | null;
  token: string | null;
}

export interface Hotel {
  id: string;
  name: string;
  description?: string;
  city: string;
  country: string;
  amenities: string[];
  rating: number;
  totalReviews: number;
  ownerId?: string;
  minPricePerNight?: number;
}

export interface Room {
  id: string;
  roomNumber: string;
  roomType: string;
  pricePerNight: number;
  maxOccupancy: number;
}

export interface HotelDetail extends Hotel {
  rooms: Room[];
}

export interface Booking {
  id: string;
  roomId: string;
  hotelId: string;
  checkInDate: string;
  checkOutDate: string;
  guests: number;
  totalPrice: number;
  status: BookingStatus;
  bookingDate: string;
  cancelledAt?: string | null;
  hotelName?: string;
  roomNumber?: string;
  roomType?: string;
}

export interface OwnerBooking {
  id: string;
  hotelId: string;
  hotelName: string;
  hotelCity: string;
  hotelCountry: string;
  roomId: string;
  roomNumber: string;
  roomType: string;
  roomPricePerNight: number;
  maxOccupancy: number;
  userId: string;
  customer: {
    id: string;
    name: string;
    email: string;
    phone?: string | null;
  };
  checkInDate: string;
  checkOutDate: string;
  guests: number;
  totalPrice: number;
  status: BookingStatus;
  bookingDate: string;
  cancelledAt?: string | null;
}

export interface Review {
  id: string;
  userId: string;
  hotelId: string;
  bookingId: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  error?: string;
}

export interface HotelFilters {
  city?: string;
  country?: string;
  minPrice?: string;
  maxPrice?: string;
  minRating?: string;
}
