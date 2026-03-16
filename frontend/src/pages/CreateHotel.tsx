import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { getApiErrorMessage } from '../api/client';
import { hotelsApi } from '../api/hotels';
import { PageLayout } from '../components/layout/PageLayout';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';

export default function CreateHotel() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: '',
    description: '',
    city: '',
    country: '',
  });
  const [amenityInput, setAmenityInput] = useState('');
  const [amenities, setAmenities] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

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
    const name = form.name.trim();
    const city = form.city.trim();
    const country = form.country.trim();

    if (!name || !city || !country) {
      setError('Name, city, and country are required.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await hotelsApi.create({
        name,
        description: form.description.trim() || undefined,
        city,
        country,
        amenities,
      });

      if (!response.data.success || !response.data.data?.id) {
        throw new Error(response.data.error ?? 'Unable to create hotel.');
      }

      navigate(`/owner/hotels/${response.data.data.id}/rooms`, {
        replace: true,
        state: {
          hotelCreated: true,
          hotelName: response.data.data.name,
        },
      });
    } catch (submitError) {
      setError(getApiErrorMessage(submitError, 'Unable to create hotel right now.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <PageLayout>
      <section className="bg-noir-900 border border-white/[0.05] rounded-[1.25rem] mb-8 p-6 md:p-8 lg:px-10 lg:py-10">
        <p className="mb-2 text-gold-300 text-[0.65rem] font-semibold tracking-[0.25em] uppercase">New property</p>
        <h1 className="font-serif text-sand-50 font-medium leading-tight text-3xl md:text-4xl lg:text-5xl">Add a Hotel</h1>
        <p className="mt-3 text-sand-300 leading-relaxed max-w-[52ch]">
          Fill in the basics first — you can add rooms after the hotel is created.
        </p>
      </section>

      <section className="bg-noir-900 border border-white/[0.05] rounded-[1.25rem] mb-8 p-6">
        {error ? <div className="mb-5 text-sm py-2.5 px-4 rounded-[10px] border border-red-500/[0.15] bg-red-500/[0.05] text-red-300">{error}</div> : null}

        <form className="grid gap-4" onSubmit={handleSubmit}>
          <Input
            label="Hotel name"
            name="name"
            required
            value={form.name}
            onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))}
          />
          <label className="grid gap-1.5" htmlFor="description">
            <span className="text-sm text-sand-200 font-medium">Description</span>
            <textarea
              id="description"
              className="w-full text-sand-50 transition duration-200 py-2.5 px-4 rounded-[10px] border border-white/[0.08] bg-white/[0.03] text-[0.9rem] placeholder:text-sand-400/60 focus:outline-none focus:border-gold-300/40 focus:bg-white/[0.05] focus:ring-[3px] focus:ring-gold-400/[0.08] resize-y min-h-[120px]"
              rows={5}
              value={form.description}
              onChange={(event) =>
                setForm((current) => ({ ...current, description: event.target.value }))
              }
              placeholder="Describe the property, atmosphere, and positioning."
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
              hint="Press Enter or use the add button to build the amenity list."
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
            <Button type="submit" loading={loading}>
              Publish Hotel
            </Button>
          </div>
        </form>
      </section>
    </PageLayout>
  );
}
