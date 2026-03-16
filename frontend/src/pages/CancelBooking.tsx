import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { bookingsApi } from '../api/bookings';
import { getApiErrorMessage } from '../api/client';
import { PageLayout } from '../components/layout/PageLayout';
import { Button } from '../components/ui/Button';
import { Spinner } from '../components/ui/Spinner';
import type { Booking } from '../types';
import { isBookingCancellable } from '../utils/booking';

export default function CancelBooking() {
  const navigate = useNavigate();
  const { bookingId } = useParams();
  const [booking, setBooking] = useState<Booking | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let isActive = true;

    const fetchBooking = async () => {
      if (!bookingId) {
        setError('Booking not found.');
        setLoading(false);
        return;
      }

      setLoading(true);
      setError('');

      try {
        const response = await bookingsApi.list();

        if (!response.data.success) {
          throw new Error(response.data.error ?? 'Unable to load booking.');
        }

        if (isActive) {
          const matchedBooking = response.data.data.find((item) => item.id === bookingId) ?? null;
          setBooking(matchedBooking);
        }
      } catch (requestError) {
        if (isActive) {
          setError(getApiErrorMessage(requestError, 'Unable to load booking right now.'));
        }
      } finally {
        if (isActive) {
          setLoading(false);
        }
      }
    };

    fetchBooking();

    return () => {
      isActive = false;
    };
  }, [bookingId]);

  const handleCancelBooking = async () => {
    if (!bookingId || !booking) {
      return;
    }

    setSaving(true);
    setError('');

    try {
      const response = await bookingsApi.cancel(bookingId);

      if (!response.data.success) {
        throw new Error(response.data.error ?? 'Unable to cancel booking.');
      }

      navigate('/bookings', {
        replace: true,
        state: {
          cancelledBooking: true,
          hotelName: booking.hotelName,
          roomNumber: booking.roomNumber,
        },
      });
    } catch (submitError) {
      setError(getApiErrorMessage(submitError, 'Unable to cancel the booking right now.'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <PageLayout>
      {loading ? (
        <div className="grid place-items-center min-h-[200px]">
          <Spinner size="lg" />
        </div>
      ) : null}

      {error ? <div className="mb-5 text-sm py-2.5 px-4 rounded-[10px] border border-red-500/[0.15] bg-red-500/[0.05] text-red-300">{error}</div> : null}

      {!loading && !booking ? (
        <section className="bg-noir-900 border border-white/[0.05] rounded-[1.25rem] mb-8 p-6">
          <div className="text-center py-12 px-6 rounded-2xl border border-dashed border-white/[0.06] bg-white/[0.01]">
            <h2 className="mb-2 font-serif text-xl text-sand-200 font-medium">Booking not found.</h2>
            <p className="text-sm text-sand-400">We could not locate that reservation in your account.</p>
            <Link className="inline-flex cursor-pointer items-center justify-center gap-2 font-medium transition-all duration-200 rounded-[10px] px-5 py-2.5 text-sm text-obsidian bg-gradient-to-br from-gold-200 to-gold-400 hover:-translate-y-px" to="/bookings">
              Back to bookings
            </Link>
          </div>
        </section>
      ) : null}

      {!loading && booking ? (
        <section className="bg-noir-900 border border-white/[0.05] rounded-[1.25rem] mb-8 p-6">
          <div className="mb-5 flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="mb-2 text-gold-300 text-[0.65rem] font-semibold tracking-[0.25em] uppercase">Booking cancellation</p>
              <h1 className="font-serif text-2xl text-sand-50 font-medium leading-tight">{booking.hotelName ?? 'Reservation'}</h1>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <div className="bg-noir-900 border border-white/[0.05] rounded-[1.25rem] grid gap-3 p-5">
              <p className="text-sand-400 text-[0.6rem] font-semibold tracking-[0.16em] uppercase">Room {booking.roomNumber ?? 'Reserved'}</p>
              <h3 className="font-serif text-lg text-sand-50 font-semibold">{booking.roomType ?? 'Hotel stay'}</h3>
              <div className="grid gap-0.5 text-sm text-sand-300">
                <span>Check in: {booking.checkInDate}</span>
                <span>Check out: {booking.checkOutDate}</span>
              </div>
            </div>

            <div className="bg-noir-900 border border-white/[0.05] rounded-[1.25rem] mb-8 p-6">
              {isBookingCancellable(booking) ? (
                <>
                  <p className="mt-3 text-sand-300 leading-relaxed max-w-[52ch]">
                    This will cancel the reservation immediately. This action cannot be undone.
                  </p>
                  <div className="flex flex-wrap items-center justify-between gap-3 max-md:flex-col max-md:items-start">
                    <Link className="inline-flex cursor-pointer items-center justify-center gap-2 font-medium transition-all duration-200 rounded-[10px] px-5 py-2.5 text-sm text-sand-300 hover:text-sand-50 hover:bg-white/[0.04] hover:-translate-y-px" to="/bookings">
                      Keep booking
                    </Link>
                    <Button variant="danger" type="button" loading={saving} onClick={handleCancelBooking}>
                      Confirm Cancellation
                    </Button>
                  </div>
                </>
              ) : (
                <div className="text-center py-12 px-6 rounded-2xl border border-dashed border-white/[0.06] bg-white/[0.01]">
                  <h2 className="mb-2 font-serif text-xl text-sand-200 font-medium">This booking can no longer be cancelled.</h2>
                  <p className="text-sm text-sand-400">Cancellations are only available up to 24 hours before check-in.</p>
                  <Link className="inline-flex cursor-pointer items-center justify-center gap-2 font-medium transition-all duration-200 rounded-[10px] px-5 py-2.5 text-sm text-obsidian bg-gradient-to-br from-gold-200 to-gold-400 hover:-translate-y-px" to="/bookings">
                    Back to bookings
                  </Link>
                </div>
              )}
            </div>
          </div>
        </section>
      ) : null}
    </PageLayout>
  );
}
