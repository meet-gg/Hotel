import { createBrowserRouter, Navigate } from 'react-router-dom';
import ProtectedRoute from './ProtectedRoute';
import RoleRoute from './RoleRoute';
import Landing from '../pages/Landing';
import Login from '../pages/Login';
import Signup from '../pages/Signup';
import Hotels from '../pages/Hotels';
import HotelDetail from '../pages/HotelDetail';
import MyBookings from '../pages/MyBookings';
import OwnerDashboard from '../pages/OwnerDashboard';
import OwnerBookings from '../pages/OwnerBookings';
import CreateHotel from '../pages/CreateHotel';
import EditHotel from '../pages/EditHotel';
import HotelRooms from '../pages/HotelRooms';
import CancelBooking from '../pages/CancelBooking';
import BookingReview from '../pages/BookingReview';

export const router = createBrowserRouter([
  {
    path: '/',
    element: <Landing />,
  },
  {
    path: '/login',
    element: <Login />,
  },
  {
    path: '/signup',
    element: <Signup />,
  },
  {
    path: '/hotels',
    element: (
      <ProtectedRoute>
        <Hotels />
      </ProtectedRoute>
    ),
  },
  {
    path: '/hotels/:hotelId',
    element: (
      <ProtectedRoute>
        <HotelDetail />
      </ProtectedRoute>
    ),
  },
  {
    path: '/bookings',
    element: (
      <ProtectedRoute>
        <RoleRoute role="customer">
          <MyBookings />
        </RoleRoute>
      </ProtectedRoute>
    ),
  },
  {
    path: '/my-bookings',
    element: <Navigate to="/bookings" replace />,
  },
  {
    path: '/bookings/:bookingId/cancel',
    element: (
      <ProtectedRoute>
        <RoleRoute role="customer">
          <CancelBooking />
        </RoleRoute>
      </ProtectedRoute>
    ),
  },
  {
    path: '/bookings/:bookingId/review',
    element: (
      <ProtectedRoute>
        <RoleRoute role="customer">
          <BookingReview />
        </RoleRoute>
      </ProtectedRoute>
    ),
  },
  {
    path: '/owner/hotels',
    element: (
      <ProtectedRoute>
        <RoleRoute role="owner">
          <OwnerDashboard />
        </RoleRoute>
      </ProtectedRoute>
    ),
  },
  {
    path: '/owner/bookings',
    element: (
      <ProtectedRoute>
        <RoleRoute role="owner">
          <OwnerBookings />
        </RoleRoute>
      </ProtectedRoute>
    ),
  },
  {
    path: '/owner/dashboard',
    element: <Navigate to="/owner/hotels" replace />,
  },
  {
    path: '/owner/hotels/new',
    element: (
      <ProtectedRoute>
        <RoleRoute role="owner">
          <CreateHotel />
        </RoleRoute>
      </ProtectedRoute>
    ),
  },
  {
    path: '/owner/hotels/:hotelId/edit',
    element: (
      <ProtectedRoute>
        <RoleRoute role="owner">
          <EditHotel />
        </RoleRoute>
      </ProtectedRoute>
    ),
  },
  {
    path: '/owner/hotels/:hotelId/rooms',
    element: (
      <ProtectedRoute>
        <RoleRoute role="owner">
          <HotelRooms />
        </RoleRoute>
      </ProtectedRoute>
    ),
  },
  {
    path: '*',
    element: <Navigate to="/" replace />,
  },
]);
