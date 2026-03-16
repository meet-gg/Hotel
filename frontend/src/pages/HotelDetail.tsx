import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { getApiErrorMessage } from '../api/client';
import { bookingsApi } from '../api/bookings';
import { hotelsApi } from '../api/hotels';
import { PageLayout } from '../components/layout/PageLayout';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Modal } from '../components/ui/Modal';
import { Spinner } from '../components/ui/Spinner';
import { useAuth } from '../hooks/useAuth';
import type { HotelDetail as HotelDetailType, Room } from '../types';

const currency = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
});

function todayString() {
  const now = new Date();
  const local = new Date(now.getTime() - now.getTimezoneOffset() * 60_000);
  return local.toISOString().split('T')[0];
}

export default function HotelDetail() {
  const { hotelId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [hotel, setHotel] = useState<HotelDetailType | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedRoom, setSelectedRoom] = useState<Room | null>(null);
  const [bookingForm, setBookingForm] = useState({
    checkInDate: '',
    checkOutDate: '',
    guests: 1,
  });
  const [bookingLoading, setBookingLoading] = useState(false);
  const [bookingError, setBookingError] = useState('');

  useEffect(() => {
    let isActive = true;

    const fetchHotel = async () => {
      if (!hotelId) {
        setError('Hotel not found.');
        setLoading(false);
        return;
      }

      setLoading(true);
      setError('');

      try {
        const response = await hotelsApi.getById(hotelId);

        if (!response.data.success) {
          throw new Error(response.data.error ?? 'Unable to load hotel details.');
        }

        if (isActive) {
          setHotel(response.data.data);
        }
      } catch (requestError) {
        if (isActive) {
          setError(getApiErrorMessage(requestError, 'Unable to load hotel details right now.'));
        }
      } finally {
        if (isActive) {
          setLoading(false);
        }
      }
    };

    fetchHotel();

    return () => {
      isActive = false;
    };
  }, [hotelId]);

  const openBooking = (room: Room) => {
    setSelectedRoom(room);
    setBookingForm({
      checkInDate: '',
      checkOutDate: '',
      guests: 1,
    });
    setBookingError('');
  };

  const closeBooking = () => {
    setSelectedRoom(null);
    setBookingError('');
  };

  const bookingPreview = useMemo(() => {
    if (!selectedRoom || !bookingForm.checkInDate || !bookingForm.checkOutDate) {
      return null;
    }

    const checkIn = new Date(`${bookingForm.checkInDate}T00:00:00`);
    const checkOut = new Date(`${bookingForm.checkOutDate}T00:00:00`);
    const nights = Math.ceil((checkOut.getTime() - checkIn.getTime()) / (1000 * 60 * 60 * 24));

    if (nights <= 0) {
      return null;
    }

    return {
      nights,
      totalPrice: nights * selectedRoom.pricePerNight,
    };
  }, [bookingForm.checkInDate, bookingForm.checkOutDate, selectedRoom]);

  const handleBookingSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!selectedRoom) {
      return;
    }

    if (!bookingForm.checkInDate || !bookingForm.checkOutDate) {
      setBookingError('Please select both check-in and check-out dates.');
      return;
    }

    if (bookingForm.checkInDate < todayString() || bookingForm.checkOutDate < todayString()) {
      setBookingError('Choose today or a future date for your stay.');
      return;
    }

    if (bookingForm.checkOutDate <= bookingForm.checkInDate) {
      setBookingError('Check-out must be later than check-in.');
      return;
    }

    if (bookingForm.guests < 1) {
      setBookingError('At least one guest is required.');
      return;
    }

    if (bookingForm.guests > selectedRoom.maxOccupancy) {
      setBookingError(`This room accommodates up to ${selectedRoom.maxOccupancy} guests.`);
      return;
    }

    setBookingLoading(true);
    setBookingError('');

    try {
      const response = await bookingsApi.create({
        roomId: selectedRoom.id,
        checkInDate: bookingForm.checkInDate,
        checkOutDate: bookingForm.checkOutDate,
        guests: bookingForm.guests,
      });

      if (!response.data.success) {
        throw new Error(response.data.error ?? 'Unable to create booking.');
      }

      closeBooking();
      navigate('/bookings', {
        state: {
          bookingCreated: true,
          hotelName: hotel?.name,
          roomNumber: selectedRoom.roomNumber,
        },
      });
    } catch (submitError) {
      setBookingError(getApiErrorMessage(submitError, 'Unable to create booking right now.'));
    } finally {
      setBookingLoading(false);
    }
  };

  return (
    <PageLayout wide>
      {loading ? (
        <div className="grid place-items-center min-h-[200px]">
          <Spinner size="lg" />
        </div>
      ) : null}

      {error ? <div className="mb-5 text-sm py-2.5 px-4 rounded-[10px] border border-red-500/[0.15] bg-red-500/[0.05] text-red-300">{error}</div> : null}

      {!loading && hotel ? (
        <>
          <section className="bg-noir-900 border border-white/[0.05] rounded-[1.25rem] mb-8 p-6 md:p-8 lg:px-10 lg:py-10">
            <div className="flex flex-col gap-4">
              <p className="mb-2 text-gold-300 text-[0.65rem] font-semibold tracking-[0.25em] uppercase">Property</p>
              <h1 className="font-serif text-sand-50 font-medium leading-tight text-3xl md:text-4xl lg:text-5xl">{hotel.name}</h1>
              <p className="mt-3 text-sand-300 leading-relaxed max-w-[52ch]">
                {hotel.description?.trim() ||
                  'No description provided for this property.'}
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                <span className="text-sm text-sand-300 py-1 px-3.5 rounded-md bg-white/[0.03] border border-white/[0.04]">
                  {hotel.city}, {hotel.country}
                </span>
                <span className="text-sm text-sand-300 py-1 px-3.5 rounded-md bg-white/[0.03] border border-white/[0.04]">★ {hotel.rating.toFixed(1)}</span>
                <span className="text-sm text-sand-300 py-1 px-3.5 rounded-md bg-white/[0.03] border border-white/[0.04]">{hotel.totalReviews} reviews</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {hotel.amenities.map((amenity) => (
                  <Badge key={amenity} variant="gold">
                    {amenity}
                  </Badge>
                ))}
              </div>
            </div>
          </section>

          <section className="bg-noir-900 border border-white/[0.05] rounded-[1.25rem] mb-8 p-6">
            <div className="mb-5 flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
              <div>
                <p className="mb-2 text-gold-300 text-[0.65rem] font-semibold tracking-[0.25em] uppercase">Rooms</p>
                <h2 className="font-serif text-2xl text-sand-50 font-medium leading-tight">Available inventory</h2>
              </div>
              {user?.role !== 'customer' ? (
                <p className="text-sand-300 leading-relaxed">
                  Bookings are available to customer accounts. Owners can manage room inventory from
                  the dashboard.
                </p>
              ) : null}
            </div>

            {hotel.rooms.length === 0 ? (
              <div className="text-center py-12 px-6 rounded-2xl border border-dashed border-white/[0.06] bg-white/[0.01]">
                <h2 className="mb-2 font-serif text-xl text-sand-200 font-medium">No rooms available yet.</h2>
                <p className="text-sm text-sand-400">The owner has not published room inventory for this property.</p>
              </div>
            ) : (
              <div className="grid gap-5 grid-cols-1 lg:grid-cols-2">
                {hotel.rooms.map((room) => (
                  <article className="bg-noir-900 border border-white/[0.05] rounded-[1.25rem] grid gap-3 p-5" key={room.id}>
                    <p className="text-sand-400 text-[0.6rem] font-semibold tracking-[0.16em] uppercase">Room {room.roomNumber}</p>
                    <h3 className="font-serif text-lg text-sand-50 font-semibold">{room.roomType}</h3>
                    <div className="grid gap-0.5 text-sm text-sand-300">
                      <span>{currency.format(room.pricePerNight)} / night</span>
                      <span>Up to {room.maxOccupancy} guests</span>
                    </div>
                    {user?.role === 'customer' ? (
                      <Button type="button" onClick={() => openBooking(room)}>
                        Reserve Room
                      </Button>
                    ) : null}
                  </article>
                ))}
              </div>
            )}
          </section>
        </>
      ) : null}

      <Modal
        open={Boolean(selectedRoom)}
        onClose={closeBooking}
        title={selectedRoom ? `Reserve ${selectedRoom.roomType}` : 'Reserve room'}
      >
        {selectedRoom ? (
          <form className="grid gap-4" onSubmit={handleBookingSubmit}>
            <div className="flex flex-wrap items-center justify-between gap-3 py-3.5 px-4 rounded-[10px] border border-white/[0.05] bg-white/[0.02] max-md:flex-col max-md:items-start">
              <span>Room {selectedRoom.roomNumber}</span>
              <strong>{currency.format(selectedRoom.pricePerNight)} / night</strong>
            </div>

            <Input
              label="Check-in date"
              name="checkInDate"
              type="date"
              min={todayString()}
              required
              value={bookingForm.checkInDate}
              onChange={(event) =>
                setBookingForm((current) => ({ ...current, checkInDate: event.target.value }))
              }
            />
            <Input
              label="Check-out date"
              name="checkOutDate"
              type="date"
              min={bookingForm.checkInDate || todayString()}
              required
              value={bookingForm.checkOutDate}
              onChange={(event) =>
                setBookingForm((current) => ({ ...current, checkOutDate: event.target.value }))
              }
            />
            <Input
              label="Guests"
              name="guests"
              type="number"
              min="1"
              max={selectedRoom.maxOccupancy}
              required
              value={bookingForm.guests}
              onChange={(event) =>
                setBookingForm((current) => ({
                  ...current,
                  guests: Number(event.target.value || 1),
                }))
              }
              hint={`Maximum occupancy: ${selectedRoom.maxOccupancy}`}
            />

            {bookingPreview ? (
              <div className="flex flex-wrap items-center justify-between gap-3 py-3.5 px-4 rounded-[10px] border border-white/[0.05] bg-white/[0.02] max-md:flex-col max-md:items-start">
                <span>
                  {bookingPreview.nights} night{bookingPreview.nights > 1 ? 's' : ''}
                </span>
                <strong>{currency.format(bookingPreview.totalPrice)}</strong>
              </div>
            ) : null}

            {bookingError ? <div className="mb-5 text-sm py-2.5 px-4 rounded-[10px] border border-red-500/[0.15] bg-red-500/[0.05] text-red-300">{bookingError}</div> : null}

            <div className="flex flex-wrap items-center justify-between gap-3 max-md:flex-col max-md:items-start">
              <Button type="button" variant="ghost" onClick={closeBooking}>
                Cancel
              </Button>
              <Button type="submit" loading={bookingLoading}>
                Confirm Booking
              </Button>
            </div>
          </form>
        ) : null}
      </Modal>
    </PageLayout>
  );
}
