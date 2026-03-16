import { useEffect, useState, type FormEvent } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { getApiErrorMessage } from '../api/client';
import { hotelsApi } from '../api/hotels';
import { PageLayout } from '../components/layout/PageLayout';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Spinner } from '../components/ui/Spinner';
import { useAuth } from '../hooks/useAuth';
import type { HotelDetail } from '../types';

export default function EditHotel() {
  const navigate = useNavigate();
  const { hotelId } = useParams();
  const { user } = useAuth();
  const [hotel, setHotel] = useState<HotelDetail | null>(null);
  const [form, setForm] = useState({
    name: '',
    description: '',
    city: '',
    country: '',
  });
  const [amenityInput, setAmenityInput] = useState('');
  const [amenities, setAmenities] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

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
          throw new Error(response.data.error ?? 'Unable to load hotel.');
        }

        if (isActive) {
          const nextHotel = response.data.data;
          setHotel(nextHotel);
          setForm({
            name: nextHotel.name,
            description: nextHotel.description ?? '',
            city: nextHotel.city,
            country: nextHotel.country,
          });
          setAmenities(nextHotel.amenities);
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

  const addAmenity = () => {
    const value = amenityInput.trim();

    if (!value || amenities.includes(value)) {
      setAmenityInput('');
      return;
    }

    setAmenities((current) => [...current, value]);
    setAmenityInput('');
  };

  const removeAmenity = (amenity: string) => {
    setAmenities((current) => current.filter((item) => item !== amenity));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!hotelId) {
      setError('Hotel not found.');
      return;
    }

    setSaving(true);
    setError('');
    setSuccess('');

    try {
      const response = await hotelsApi.update(hotelId, {
        name: form.name.trim(),
        description: form.description.trim() || undefined,
        city: form.city.trim(),
        country: form.country.trim(),
        amenities,
      });

      if (!response.data.success) {
        throw new Error(response.data.error ?? 'Unable to update hotel.');
      }

      setSuccess('Hotel updated successfully.');
      setHotel((current) =>
        current
          ? {
              ...current,
              ...response.data.data,
              amenities,
            }
          : current,
      );
    } catch (submitError) {
      setError(getApiErrorMessage(submitError, 'Unable to update hotel right now.'));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!hotelId || !window.confirm('Delete this hotel? This cannot be undone.')) {
      return;
    }

    setDeleting(true);
    setError('');
    setSuccess('');

    try {
      const response = await hotelsApi.delete(hotelId);

      if (!response.data.success) {
        throw new Error(response.data.error ?? 'Unable to delete hotel.');
      }

      navigate('/owner/hotels', {
        replace: true,
        state: { hotelDeleted: true },
      });
    } catch (submitError) {
      setError(getApiErrorMessage(submitError, 'Unable to delete hotel right now.'));
    } finally {
      setDeleting(false);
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
      {success ? <div className="mb-5 text-sm py-2.5 px-4 rounded-[10px] border border-emerald-500/[0.15] bg-emerald-500/[0.05] text-emerald-300">{success}</div> : null}

      {!loading && hotel ? (
        <>
          <section className="bg-noir-900 border border-white/[0.05] rounded-[1.25rem] mb-8 p-6 md:p-8 lg:px-10 lg:py-10">
            <p className="mb-2 text-gold-300 text-[0.65rem] font-semibold tracking-[0.25em] uppercase">Hotel editor</p>
            <h1 className="font-serif text-sand-50 font-medium leading-tight text-3xl md:text-4xl lg:text-5xl">{hotel.name}</h1>
            <p className="mt-3 text-sand-300 leading-relaxed max-w-[52ch]">
              Update hotel identity, location, and amenities. Deletion is only available when no
              bookings exist.
            </p>
          </section>

          {hotel.ownerId !== user?.id ? (
            <section className="bg-noir-900 border border-white/[0.05] rounded-[1.25rem] mb-8 p-6">
              <div className="text-center py-12 px-6 rounded-2xl border border-dashed border-white/[0.06] bg-white/[0.01]">
                <h2 className="mb-2 font-serif text-xl text-sand-200 font-medium">This hotel belongs to another owner.</h2>
                <p className="text-sm text-sand-400">You can only edit hotels attached to your own owner account.</p>
              </div>
            </section>
          ) : (
            <section className="bg-noir-900 border border-white/[0.05] rounded-[1.25rem] mb-8 p-6">
              <form className="grid gap-4" onSubmit={handleSubmit}>
                <Input
                  label="Hotel name"
                  name="name"
                  required
                  value={form.name}
                  onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))}
                />

                <label className="grid gap-1.5" htmlFor="edit-hotel-description">
                  <span className="text-sm text-sand-200 font-medium">Description</span>
                  <textarea
                    id="edit-hotel-description"
                    className="w-full text-sand-50 transition duration-200 py-2.5 px-4 rounded-[10px] border border-white/[0.08] bg-white/[0.03] text-[0.9rem] placeholder:text-sand-400/60 focus:outline-none focus:border-gold-300/40 focus:bg-white/[0.05] focus:ring-[3px] focus:ring-gold-400/[0.08] resize-y min-h-[120px]"
                    rows={5}
                    value={form.description}
                    onChange={(event) =>
                      setForm((current) => ({ ...current, description: event.target.value }))
                    }
                  />
                </label>

                <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                  <Input
                    label="City"
                    name="city"
                    required
                    value={form.city}
                    onChange={(event) => setForm((current) => ({ ...current, city: event.target.value }))}
                  />
                  <Input
                    label="Country"
                    name="country"
                    required
                    value={form.country}
                    onChange={(event) =>
                      setForm((current) => ({ ...current, country: event.target.value }))
                    }
                  />
                </div>

                <div className="grid grid-cols-1 gap-3 lg:grid-cols-[1fr_auto]">
                  <Input
                    label="Amenities"
                    name="amenity"
                    value={amenityInput}
                    onChange={(event) => setAmenityInput(event.target.value)}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter') {
                        event.preventDefault();
                        addAmenity();
                      }
                    }}
                    hint="Press Enter to add an amenity."
                  />
                  <Button type="button" variant="secondary" onClick={addAmenity}>
                    Add Amenity
                  </Button>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {amenities.map((amenity) => (
                    <button
                      key={amenity}
                      className="inline-flex cursor-pointer items-center gap-1.5 text-sm text-sand-300 transition-colors duration-150 hover:text-sand-50"
                      type="button"
                      onClick={() => removeAmenity(amenity)}
                      aria-label={`Remove ${amenity}`}
                    >
                      <Badge variant="gold">{amenity}</Badge>
                      <span>×</span>
                    </button>
                  ))}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 max-md:flex-col max-md:items-start">
                  <Button type="button" variant="ghost" onClick={() => navigate('/owner/hotels')}>
                    Back
                  </Button>
                  <Button type="submit" loading={saving}>
                    Save Changes
                  </Button>
                </div>
              </form>

              <div className="mb-5 flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between mt-8">
                <div>
                  <p className="mb-2 text-gold-300 text-[0.65rem] font-semibold tracking-[0.25em] uppercase">Danger zone</p>
                  <h2 className="font-serif text-2xl text-sand-50 font-medium leading-tight">Delete hotel</h2>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 py-3.5 px-4 rounded-[10px] border border-white/[0.05] bg-white/[0.02] max-md:flex-col max-md:items-start">
                <span>Delete this hotel only if you no longer need it.</span>
                <Button type="button" variant="danger" loading={deleting} onClick={handleDelete}>
                  Delete Hotel
                </Button>
              </div>
            </section>
          )}
        </>
      ) : null}
    </PageLayout>
  );
}
