import { useEffect, useMemo, useState } from 'react';
import { hotelsApi } from '../api/hotels';
import { getApiErrorMessage } from '../api/client';
import { HotelCard } from '../components/HotelCard';
import { HotelFilters } from '../components/HotelFilters';
import { PageLayout } from '../components/layout/PageLayout';
import { Spinner } from '../components/ui/Spinner';
import type { Hotel, HotelFilters as HotelFilterValues } from '../types';

function sanitizeFilters(filters: HotelFilterValues) {
  const next: HotelFilterValues = {};

  (Object.keys(filters) as Array<keyof HotelFilterValues>).forEach((key) => {
    const value = filters[key]?.trim();
    if (value) {
      next[key] = value;
    }
  });

  return next;
}

export default function Hotels() {
  const [filters, setFilters] = useState<HotelFilterValues>({});
  const [hotels, setHotels] = useState<Hotel[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [debouncedFilters, setDebouncedFilters] = useState<HotelFilterValues>({});

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedFilters(sanitizeFilters(filters));
    }, 350);

    return () => window.clearTimeout(timer);
  }, [filters]);

  useEffect(() => {
    let isActive = true;

    const fetchHotels = async () => {
      setLoading(true);
      setError('');

      try {
        const response = await hotelsApi.list(debouncedFilters);

        if (!response.data.success) {
          throw new Error(response.data.error ?? 'Unable to fetch hotels.');
        }

        if (isActive) {
          setHotels(response.data.data);
        }
      } catch (requestError) {
        if (isActive) {
          setError(getApiErrorMessage(requestError, 'Unable to fetch hotels right now.'));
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
  }, [debouncedFilters]);

  const activeFilterCount = useMemo(
    () => Object.values(debouncedFilters).filter(Boolean).length,
    [debouncedFilters],
  );

  return (
    <PageLayout wide>
      <section className="bg-noir-900 border border-white/[0.05] rounded-[1.25rem] mb-8 p-6 md:p-8 lg:px-10 lg:py-10">
        <p className="mb-2 text-gold-300 text-[0.65rem] font-semibold tracking-[0.25em] uppercase">Collection</p>
        <h1 className="font-serif text-sand-50 font-medium leading-tight text-3xl md:text-4xl lg:text-5xl">Explore Hotels</h1>
        <p className="mt-3 text-sand-300 leading-relaxed max-w-[52ch]">
          Browse hotels with transparent rates, real guest ratings, and detailed amenity lists.
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <span className="text-sm text-sand-300 py-1 px-3.5 rounded-md bg-white/[0.03] border border-white/[0.04]">{hotels.length} properties</span>
          {activeFilterCount > 0 ? <span className="text-sm text-sand-300 py-1 px-3.5 rounded-md bg-white/[0.03] border border-white/[0.04]">{activeFilterCount} filters active</span> : null}
        </div>
      </section>

      <HotelFilters filters={filters} onChange={setFilters} onClear={() => setFilters({})} />

      {error ? <div className="mb-5 text-sm py-2.5 px-4 rounded-[10px] border border-red-500/[0.15] bg-red-500/[0.05] text-red-300">{error}</div> : null}

      {loading ? (
        <div className="grid place-items-center min-h-[200px]">
          <Spinner size="lg" />
        </div>
      ) : null}

      {!loading && hotels.length === 0 ? (
        <div className="text-center py-12 px-6 rounded-2xl border border-dashed border-white/[0.06] bg-white/[0.01]">
          <h2 className="mb-2 font-serif text-xl text-sand-200 font-medium">No hotels matched your brief.</h2>
          <p className="text-sm text-sand-400">Try broadening your city, country, or pricing filters to reveal more options.</p>
        </div>
      ) : null}

      {!loading && hotels.length > 0 ? (
        <section className="grid gap-5 grid-cols-1 md:grid-cols-2 xl:grid-cols-3">
          {hotels.map((hotel) => (
            <HotelCard key={hotel.id} hotel={hotel} />
          ))}
        </section>
      ) : null}
    </PageLayout>
  );
}
