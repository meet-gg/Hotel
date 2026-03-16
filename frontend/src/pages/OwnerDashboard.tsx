import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { getApiErrorMessage } from '../api/client';
import { hotelsApi } from '../api/hotels';
import { HotelCard } from '../components/HotelCard';
import { PageLayout } from '../components/layout/PageLayout';
import { Spinner } from '../components/ui/Spinner';
import { useAuth } from '../hooks/useAuth';
import type { Hotel } from '../types';

export default function OwnerDashboard() {
  const location = useLocation();
  const { user } = useAuth();
  const [hotels, setHotels] = useState<Hotel[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let isActive = true;

    const fetchHotels = async () => {
      setLoading(true);
      setError('');

      try {
        const response = await hotelsApi.list();

        if (!response.data.success) {
          throw new Error(response.data.error ?? 'Unable to load hotels.');
        }

        if (isActive) {
          setHotels(response.data.data.filter((hotel) => hotel.ownerId === user?.id));
        }
      } catch (requestError) {
        if (isActive) {
          setError(getApiErrorMessage(requestError, 'Unable to load hotels right now.'));
          setHotels([]);
        }
      } finally {
        if (isActive) {
          setLoading(false);
        }
      }
    };

    fetchHotels();

    return () => {
      isActive = false;
    };
  }, [user?.id]);

  const stats = useMemo(() => {
    const averageRating =
      hotels.length > 0
        ? (hotels.reduce((sum, hotel) => sum + hotel.rating, 0) / hotels.length).toFixed(1)
        : '0.0';

    return [
      { label: 'Hotels in collection', value: String(hotels.length) },
      { label: 'Average public rating', value: averageRating },
      {
        label: 'Published amenities',
        value: String(hotels.reduce((sum, hotel) => sum + hotel.amenities.length, 0)),
      },
    ];
  }, [hotels]);

  return (
    <PageLayout wide>
      {location.state && typeof location.state === 'object' && 'hotelDeleted' in location.state ? (
        <div className="mb-5 text-sm py-2.5 px-4 rounded-[10px] border border-emerald-500/[0.15] bg-emerald-500/[0.05] text-emerald-300">Hotel deleted successfully.</div>
      ) : null}

      <section className="bg-noir-900 border border-white/[0.05] rounded-[1.25rem] mb-8 p-6 md:p-8 lg:px-10 lg:py-10">
        <p className="mb-2 text-gold-300 text-[0.65rem] font-semibold tracking-[0.25em] uppercase">Dashboard</p>
        <h1 className="font-serif text-sand-50 font-medium leading-tight text-3xl md:text-4xl lg:text-5xl">My Hotels</h1>
        <p className="mt-3 text-sand-300 leading-relaxed max-w-[52ch]">
          Manage your properties, room inventory, and guest bookings from one place.
        </p>
        <div className="mt-5 flex flex-wrap gap-3">
          <Link className="inline-flex cursor-pointer items-center justify-center gap-2 font-medium transition-all duration-200 rounded-[10px] px-5 py-2.5 text-sm text-obsidian bg-gradient-to-br from-gold-200 to-gold-400 hover:-translate-y-px" to="/owner/hotels/new">
            Add Hotel
          </Link>
        </div>
      </section>

      <section className="grid gap-5 grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 mb-8">
        {stats.map((stat) => (
          <article className="bg-noir-900 border border-white/[0.05] rounded-[1.25rem] p-6" key={stat.label}>
            <span className="text-sand-400 text-[0.6rem] font-semibold tracking-[0.16em] uppercase">{stat.label}</span>
            <strong className="mt-2 block text-3xl text-gold-200 font-serif font-medium">{stat.value}</strong>
          </article>
        ))}
      </section>

      {error ? <div className="mb-5 text-sm py-2.5 px-4 rounded-[10px] border border-red-500/[0.15] bg-red-500/[0.05] text-red-300">{error}</div> : null}

      {loading ? (
        <div className="grid place-items-center min-h-[200px]">
          <Spinner size="lg" />
        </div>
      ) : null}

      {!loading && hotels.length === 0 ? (
        <div className="text-center py-12 px-6 rounded-2xl border border-dashed border-white/[0.06] bg-white/[0.01]">
          <h2 className="mb-2 font-serif text-xl text-sand-200 font-medium">No hotels found.</h2>
          <p className="text-sm text-sand-400">Create your first property to begin publishing room inventory.</p>
        </div>
      ) : null}

      {!loading && hotels.length > 0 ? (
        <section className="grid gap-5 grid-cols-1 md:grid-cols-2 xl:grid-cols-3">
          {hotels.map((hotel) => (
            <article className="grid gap-3" key={hotel.id}>
              <HotelCard hotel={hotel} />
              <div className="flex flex-wrap items-center justify-end gap-2">
                <Link className="inline-flex cursor-pointer items-center justify-center gap-2 font-medium transition-all duration-200 rounded-[10px] px-4 py-2 text-[0.8rem] text-sand-300 hover:text-sand-50 hover:bg-white/[0.04] hover:-translate-y-px" to={`/owner/hotels/${hotel.id}/edit`}>
                  Edit Hotel
                </Link>
                <Link className="inline-flex cursor-pointer items-center justify-center gap-2 font-medium transition-all duration-200 rounded-[10px] px-4 py-2 text-[0.8rem] text-gold-200 border border-gold-400/20 bg-gold-400/[0.06] hover:bg-gold-400/[0.12] hover:-translate-y-px" to={`/owner/hotels/${hotel.id}/rooms`}>
                  Manage Rooms
                </Link>
                <Link className="inline-flex cursor-pointer items-center justify-center gap-2 font-medium transition-all duration-200 rounded-[10px] px-4 py-2 text-[0.8rem] text-gold-200 border border-gold-400/20 bg-gold-400/[0.06] hover:bg-gold-400/[0.12] hover:-translate-y-px" to={`/owner/bookings?hotelId=${hotel.id}`}>
                  View Bookings
                </Link>
              </div>
            </article>
          ))}
        </section>
      ) : null}
    </PageLayout>
  );
}
