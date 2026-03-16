import type { ChangeEvent } from 'react';
import type { HotelFilters as HotelFilterValues } from '../types';
import { Button } from './ui/Button';
import { Input } from './ui/Input';

interface HotelFiltersProps {
  filters: HotelFilterValues;
  onChange: (filters: HotelFilterValues) => void;
  onClear: () => void;
}

export function HotelFilters({ filters, onChange, onClear }: HotelFiltersProps) {
  const handleFieldChange =
    (field: keyof HotelFilterValues) => (event: ChangeEvent<HTMLInputElement>) => {
      onChange({
        ...filters,
        [field]: event.target.value,
      });
    };

  return (
    <section className="bg-noir-900 border border-white/[0.05] rounded-[1.25rem] mb-8 p-6">
      <div className="mb-5 flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="mb-2 text-gold-300 text-[0.65rem] font-semibold tracking-[0.25em] uppercase">Search</p>
          <h2 className="font-serif text-2xl text-sand-50 font-medium leading-tight">Filter hotels</h2>
        </div>
        <p className="text-sand-300 leading-relaxed">Results update as you type.</p>
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-5">
        <Input label="City" name="city" placeholder="Dubai" value={filters.city ?? ''} onChange={handleFieldChange('city')} />
        <Input label="Country" name="country" placeholder="United Arab Emirates" value={filters.country ?? ''} onChange={handleFieldChange('country')} />
        <Input label="Min Price" name="minPrice" type="number" min="0" placeholder="150" value={filters.minPrice ?? ''} onChange={handleFieldChange('minPrice')} />
        <Input label="Max Price" name="maxPrice" type="number" min="0" placeholder="900" value={filters.maxPrice ?? ''} onChange={handleFieldChange('maxPrice')} />
        <Input label="Min Rating" name="minRating" type="number" min="1" max="5" step="0.1" placeholder="4.5" value={filters.minRating ?? ''} onChange={handleFieldChange('minRating')} />
      </div>

      <div className="mt-4 flex justify-end">
        <Button variant="ghost" size="sm" onClick={onClear} type="button">
          Clear Filters
        </Button>
      </div>
    </section>
  );
}
