import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ownerApi } from '../api/owner';
import { getApiErrorMessage } from '../api/client';
import { PageLayout } from '../components/layout/PageLayout';
import { Badge } from '../components/ui/Badge';
import { Spinner } from '../components/ui/Spinner';
import type { BookingStatus, OwnerBooking } from '../types';

type OwnerBookingFilter = 'all' | BookingStatus;

const currency = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
});

const dateFormatter = new Intl.DateTimeFormat('en-US', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
});

function formatDate(value: string) {
  return dateFormatter.format(new Date(value));
}

export default function OwnerBookings() {
  const [searchParams] = useSearchParams();
  const [filter, setFilter] = useState<OwnerBookingFilter>('all');
  const [hotelId, setHotelId] = useState(() => searchParams.get('hotelId') ?? '');
  const [bookings, setBookings] = useState<OwnerBooking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setHotelId(searchParams.get('hotelId') ?? '');
  }, [searchParams]);

  useEffect(() => {
    let isActive = true;

    const fetchBookings = async () => {
      setLoading(true);
      setError('');

      try {
        const response = await ownerApi.listBookings({
          status: filter === 'all' ? undefined : filter,
          hotelId: hotelId || undefined,
        });

        if (!response.data.success) {
          throw new Error(response.data.error ?? 'Unable to load owner bookings.');
        }

        if (isActive) {
          setBookings(response.data.data);
        }
      } catch (requestError) {
        if (isActive) {
          setError(getApiErrorMessage(requestError, 'Unable to load booking details right now.'));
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
  }, [filter, hotelId]);

  const hotelOptions = useMemo(() => {
    const map = new Map<string, string>();

    bookings.forEach((booking) => {
      if (!map.has(booking.hotelId)) {
        map.set(booking.hotelId, booking.hotelName);
      }
    });

    return Array.from(map.entries()).map(([id, name]) => ({ id, name }));
  }, [bookings]);

  const tabs: OwnerBookingFilter[] = ['all', 'confirmed', 'cancelled'];

  return (
    <PageLayout wide>
      <section className="bg-noir-900 border border-white/[0.05] rounded-[1.25rem] mb-8 p-6 md:p-8 lg:px-10 lg:py-10">
        <p className="mb-2 text-gold-300 text-[0.65rem] font-semibold tracking-[0.25em] uppercase">Guest bookings</p>
        <h1 className="font-serif text-sand-50 font-medium leading-tight text-3xl md:text-4xl lg:text-5xl">Reservations</h1>
        <p className="mt-3 text-sand-300 leading-relaxed max-w-[52ch]">
          View guest details, booking totals, and cancellation history across all your hotels.
        </p>
      </section>

      <section className="bg-noir-900 border border-white/[0.05] rounded-[1.25rem] mb-8 p-6">
        <div className="mb-5 flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="mb-2 text-gold-300 text-[0.65rem] font-semibold tracking-[0.25em] uppercase">Filters</p>
            <h2 className="font-serif text-2xl text-sand-50 font-medium leading-tight">Reservations</h2>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <div className="flex flex-wrap items-center gap-2 mb-6" role="tablist" aria-label="Owner booking filters">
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

          <label className="grid gap-1.5" htmlFor="owner-hotel-filter">
            <span className="text-sm text-sand-200 font-medium">Hotel</span>
            <select
              id="owner-hotel-filter"
              className="w-full text-sand-50 transition duration-200 py-2.5 px-4 rounded-[10px] border border-white/[0.08] bg-white/[0.03] text-[0.9rem] focus:outline-none focus:border-gold-300/40 focus:bg-white/[0.05] focus:ring-[3px] focus:ring-gold-400/[0.08]"
              value={hotelId}
              onChange={(event) => setHotelId(event.target.value)}
            >
              <option className="bg-noir-900 text-sand-50" value="">All hotels</option>
              {hotelOptions.map((option) => (
                <option className="bg-noir-900 text-sand-50" key={option.id} value={option.id}>
                  {option.name}
                </option>
              ))}
            </select>
          </label>
        </div>
      </section>

      {error ? <div className="mb-5 text-sm py-2.5 px-4 rounded-[10px] border border-red-500/[0.15] bg-red-500/[0.05] text-red-300">{error}</div> : null}

      {loading ? (
        <div className="grid place-items-center min-h-[200px]">
          <Spinner size="lg" />
        </div>
      ) : null}

      {!loading && bookings.length === 0 ? (
        <div className="text-center py-12 px-6 rounded-2xl border border-dashed border-white/[0.06] bg-white/[0.01]">
          <h2 className="mb-2 font-serif text-xl text-sand-200 font-medium">No guest bookings found.</h2>
          <p className="text-sm text-sand-400">Bookings for your hotels will appear here, including cancelled reservations.</p>
        </div>
      ) : null}

      {!loading && bookings.length > 0 ? (
        <section className="grid gap-5 grid-cols-1 lg:grid-cols-2">
          {bookings.map((booking) => (
            <article className="bg-noir-900 border border-white/[0.05] rounded-[1.25rem] p-6" key={booking.id}>
              <div className="flex flex-wrap items-start justify-between gap-3 max-md:flex-col max-md:items-start">
                <div>
                  <p className="text-sand-400 text-[0.6rem] font-semibold tracking-[0.16em] uppercase">
                    {booking.hotelName} · Room {booking.roomNumber}
                  </p>
                  <h3 className="font-serif text-xl text-sand-50 font-semibold leading-tight">{booking.customer.name}</h3>
                  <p className="text-sand-300">
                    {booking.customer.email}
                    {booking.customer.phone ? ` · ${booking.customer.phone}` : ''}
                  </p>
                </div>
                <Badge variant={booking.status === 'confirmed' ? 'success' : 'error'}>
                  {booking.status}
                </Badge>
              </div>

              <div className="my-4 grid grid-cols-2 gap-3 max-md:grid-cols-1">
                <div>
                  <span className="text-sand-400 text-[0.6rem] font-semibold tracking-[0.16em] uppercase">Check in</span>
                  <strong className="mt-0.5 block text-sm text-sand-50 font-medium">{formatDate(booking.checkInDate)}</strong>
                </div>
                <div>
                  <span className="text-sand-400 text-[0.6rem] font-semibold tracking-[0.16em] uppercase">Check out</span>
                  <strong className="mt-0.5 block text-sm text-sand-50 font-medium">{formatDate(booking.checkOutDate)}</strong>
                </div>
                <div>
                  <span className="text-sand-400 text-[0.6rem] font-semibold tracking-[0.16em] uppercase">Guests</span>
                  <strong className="mt-0.5 block text-sm text-sand-50 font-medium">{booking.guests}</strong>
                </div>
                <div>
                  <span className="text-sand-400 text-[0.6rem] font-semibold tracking-[0.16em] uppercase">Total</span>
                  <strong className="mt-0.5 block text-sm text-sand-50 font-medium">{currency.format(booking.totalPrice)}</strong>
                </div>
                <div>
                  <span className="text-sand-400 text-[0.6rem] font-semibold tracking-[0.16em] uppercase">Booked on</span>
                  <strong className="mt-0.5 block text-sm text-sand-50 font-medium">{formatDate(booking.bookingDate)}</strong>
                </div>
                <div>
                  <span className="text-sand-400 text-[0.6rem] font-semibold tracking-[0.16em] uppercase">Cancellation</span>
                  <strong className="mt-0.5 block text-sm text-sand-50 font-medium">{booking.cancelledAt ? formatDate(booking.cancelledAt) : 'Active'}</strong>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 py-3.5 px-4 rounded-[10px] border border-white/[0.05] bg-white/[0.02] max-md:flex-col max-md:items-start">
                <span>
                  {booking.roomType} · {booking.hotelCity}, {booking.hotelCountry}
                </span>
                <strong>{currency.format(booking.roomPricePerNight)} / night</strong>
              </div>
            </article>
          ))}
        </section>
      ) : null}
    </PageLayout>
  );
}
