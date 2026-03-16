import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { bookingsApi } from '../api/bookings';
import { getApiErrorMessage } from '../api/client';
import { ReviewForm } from '../components/ReviewForm';
import { PageLayout } from '../components/layout/PageLayout';
import { Spinner } from '../components/ui/Spinner';
import type { Booking } from '../types';
import { isBookingReviewable } from '../utils/booking';

export default function BookingReview() {
  const navigate = useNavigate();
  const { bookingId } = useParams();
  const [booking, setBooking] = useState<Booking | null>(null);
  const [loading, setLoading] = useState(true);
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
            <Link className="inline-flex cursor-pointer items-center justify-center gap-2 font-medium transition-all duration-200 rounded-[10px] px-5 py-2.5 text-sm text-obsidian bg-gradient-to-br from-gold-200 to-gold-400 hover:-translate-y-px mt-4" to="/bookings">
              Back to bookings
            </Link>
          </div>
        </section>
      ) : null}

      {!loading && booking ? (
        <section className="bg-noir-900 border border-white/[0.05] rounded-[1.25rem] mb-8 p-6">
          <div className="mb-5 flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="mb-2 text-gold-300 text-[0.65rem] font-semibold tracking-[0.25em] uppercase">Guest review</p>
              <h1 className="font-serif text-2xl text-sand-50 font-medium leading-tight">{booking.hotelName ?? 'Share your stay'}</h1>
            </div>
          </div>

          {isBookingReviewable(booking) ? (
            <ReviewForm
              bookingId={booking.id}
              onCancel={() => navigate('/bookings')}
              onSuccess={() =>
                navigate('/bookings', {
                  replace: true,
                  state: {
                    reviewedBooking: true,
                    hotelName: booking.hotelName,
                  },
                })
              }
            />
          ) : (
            <div className="text-center py-12 px-6 rounded-2xl border border-dashed border-white/[0.06] bg-white/[0.01]">
              <h2 className="mb-2 font-serif text-xl text-sand-200 font-medium">This booking is not ready for a review.</h2>
              <p className="text-sm text-sand-400">Reviews are only available after checkout for confirmed reservations.</p>
              <Link className="inline-flex cursor-pointer items-center justify-center gap-2 font-medium transition-all duration-200 rounded-[10px] px-5 py-2.5 text-sm text-obsidian bg-gradient-to-br from-gold-200 to-gold-400 hover:-translate-y-px mt-4" to="/bookings">
                Back to bookings
              </Link>
            </div>
          )}
        </section>
      ) : null}
    </PageLayout>
  );
}
