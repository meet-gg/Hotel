import { Link } from 'react-router-dom';
import type { Booking } from '../types';
import { Badge } from './ui/Badge';
import { Button } from './ui/Button';
import { isBookingCancellable, isBookingReviewable } from '../utils/booking';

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

interface BookingCardProps {
  booking: Booking;
  onCancel?: (id: string) => void;
  onReview?: (booking: Booking) => void;
  cancelHref?: string;
  reviewHref?: string;
}

export function BookingCard({
  booking,
  onCancel,
  onReview,
  cancelHref,
  reviewHref,
}: BookingCardProps) {
  const statusVariant = booking.status === 'confirmed' ? 'success' : 'error';

  return (
    <article className="bg-noir-900 border border-white/[0.05] rounded-[1.25rem] p-6">
      <div className="flex flex-wrap items-start justify-between gap-3 max-md:flex-col max-md:items-start">
        <div>
          <p className="text-sand-400 text-[0.6rem] font-semibold tracking-[0.16em] uppercase">{booking.roomType || 'Signature room'}</p>
          <h3 className="font-serif text-xl text-sand-50 font-semibold leading-tight">{booking.hotelName || 'Reserved stay'}</h3>
          <p className="text-sand-300 leading-relaxed">
            Room {booking.roomNumber || 'TBA'} · {booking.guests} guest{booking.guests > 1 ? 's' : ''}
          </p>
        </div>
        <Badge variant={statusVariant}>{booking.status}</Badge>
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
          <span className="text-sand-400 text-[0.6rem] font-semibold tracking-[0.16em] uppercase">Booked on</span>
          <strong className="mt-0.5 block text-sm text-sand-50 font-medium">{formatDate(booking.bookingDate)}</strong>
        </div>
        <div>
          <span className="text-sand-400 text-[0.6rem] font-semibold tracking-[0.16em] uppercase">
            {booking.cancelledAt ? 'Cancelled on' : 'Total'}
          </span>
          <strong className="mt-0.5 block text-sm text-sand-50 font-medium">
            {booking.cancelledAt ? formatDate(booking.cancelledAt) : currency.format(booking.totalPrice)}
          </strong>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-end gap-2 pt-3 border-t border-white/[0.04] max-md:justify-start">
        {cancelHref && isBookingCancellable(booking) ? (
          <Link className="inline-flex cursor-pointer items-center justify-center gap-2 font-medium transition-all duration-200 rounded-[10px] px-4 py-2 text-[0.8rem] text-gold-200 border border-gold-400/20 bg-gold-400/[0.06] hover:bg-gold-400/[0.12] hover:-translate-y-px" to={cancelHref}>
            Cancel Booking
          </Link>
        ) : null}

        {!cancelHref && onCancel && isBookingCancellable(booking) ? (
          <Button variant="secondary" size="sm" onClick={() => onCancel(booking.id)}>
            Cancel Booking
          </Button>
        ) : null}

        {reviewHref && isBookingReviewable(booking) ? (
          <Link className="inline-flex cursor-pointer items-center justify-center gap-2 font-medium transition-all duration-200 rounded-[10px] px-4 py-2 text-[0.8rem] text-obsidian bg-gradient-to-br from-gold-200 to-gold-400 hover:-translate-y-px" to={reviewHref}>
            Leave Review
          </Link>
        ) : null}

        {!reviewHref && onReview && isBookingReviewable(booking) ? (
          <Button variant="primary" size="sm" onClick={() => onReview(booking)}>
            Leave Review
          </Button>
        ) : null}
      </div>
    </article>
  );
}
