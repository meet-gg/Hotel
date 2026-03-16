import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { bookingsApi } from '../api/bookings';
import { getApiErrorMessage } from '../api/client';
import { BookingCard } from '../components/BookingCard';
import { PageLayout } from '../components/layout/PageLayout';
import { Spinner } from '../components/ui/Spinner';
import type { Booking, BookingStatus } from '../types';

type BookingFilter = 'all' | BookingStatus;

export default function MyBookings() {
  const location = useLocation();
  const [filter, setFilter] = useState<BookingFilter>('all');
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const bookingSuccessMessage =
    location.state && typeof location.state === 'object' && 'bookingCreated' in location.state
      ? `Booking confirmed${'hotelName' in location.state && typeof location.state.hotelName === 'string' ? ` for ${location.state.hotelName}` : ''}${'roomNumber' in location.state && typeof location.state.roomNumber === 'string' ? ` · Room ${location.state.roomNumber}` : ''}.`
      : location.state && typeof location.state === 'object' && 'cancelledBooking' in location.state
        ? `Booking cancelled${'hotelName' in location.state && typeof location.state.hotelName === 'string' ? ` for ${location.state.hotelName}` : ''}${'roomNumber' in location.state && typeof location.state.roomNumber === 'string' ? ` · Room ${location.state.roomNumber}` : ''}.`
        : location.state && typeof location.state === 'object' && 'reviewedBooking' in location.state
          ? `Review submitted${'hotelName' in location.state && typeof location.state.hotelName === 'string' ? ` for ${location.state.hotelName}` : ''}.`
      : '';

  useEffect(() => {
    let isActive = true;

    const fetchBookings = async () => {
      setLoading(true);
      setError('');

      try {
        const response = await bookingsApi.list(filter === 'all' ? undefined : filter);

        if (!response.data.success) {
          throw new Error(response.data.error ?? 'Unable to fetch bookings.');
        }

        if (isActive) {
          setBookings(response.data.data);
        }
      } catch (requestError) {
        if (isActive) {
          setError(getApiErrorMessage(requestError, 'Unable to fetch bookings right now.'));
          setBookings([]);
        }
      } finally {
        if (isActive) {
          setLoading(false);
        }
      }
    };

    fetchBookings();

    return () => {
      isActive = false;
    };
  }, [filter]);

  const tabs: BookingFilter[] = ['all', 'confirmed', 'cancelled'];

  return (
    <PageLayout wide>
      <section className="bg-noir-900 border border-white/[0.05] rounded-[1.25rem] mb-8 p-6 md:p-8 lg:px-10 lg:py-10">
        <p className="mb-2 text-gold-300 text-[0.65rem] font-semibold tracking-[0.25em] uppercase">Bookings</p>
        <h1 className="font-serif text-sand-50 font-medium leading-tight text-3xl md:text-4xl lg:text-5xl">My Bookings</h1>
        <p className="mt-3 text-sand-300 leading-relaxed max-w-[52ch]">
          Track upcoming stays, cancel if needed, and leave reviews after checkout.
        </p>
      </section>

      <div className="flex flex-wrap items-center gap-2 mb-6" role="tablist" aria-label="Booking filters">
        {tabs.map((tab) => (
          <button
            key={tab}
            type="button"
            className={filter === tab ? 'cursor-pointer text-sm text-gold-200 font-medium py-2 px-3.5 rounded-lg bg-gold-400/[0.08]' : 'cursor-pointer text-sm text-sand-400 font-medium py-2 px-3.5 rounded-lg transition-colors duration-200 hover:text-sand-100 hover:bg-white/[0.04]'}
            onClick={() => setFilter(tab)}
          >
            {tab === 'all' ? 'All' : tab.charAt(0).toUpperCase() + tab.slice(1)}
          </button>
        ))}
      </div>

      {bookingSuccessMessage ? (
        <div className="mb-5 text-sm py-2.5 px-4 rounded-[10px] border border-emerald-500/[0.15] bg-emerald-500/[0.05] text-emerald-300">{bookingSuccessMessage}</div>
      ) : null}
      {error ? <div className="mb-5 text-sm py-2.5 px-4 rounded-[10px] border border-red-500/[0.15] bg-red-500/[0.05] text-red-300">{error}</div> : null}

      {loading ? (
        <div className="grid place-items-center min-h-[200px]">
          <Spinner size="lg" />
        </div>
      ) : null}

      {!loading && bookings.length === 0 ? (
        <div className="text-center py-12 px-6 rounded-2xl border border-dashed border-white/[0.06] bg-white/[0.01]">
          <h2 className="mb-2 font-serif text-xl text-sand-200 font-medium">No bookings in this view.</h2>
          <p className="text-sm text-sand-400">Reservations you make will appear here with live status updates.</p>
        </div>
      ) : null}

      {!loading && bookings.length > 0 ? (
        <section className="grid gap-5 grid-cols-1 lg:grid-cols-2">
          {bookings.map((booking) => (
            <BookingCard
              key={booking.id}
              booking={booking}
              cancelHref={`/bookings/${booking.id}/cancel`}
              reviewHref={`/bookings/${booking.id}/review`}
            />
          ))}
        </section>
      ) : null}
    </PageLayout>
  );
}
