import { Link } from 'react-router-dom';
import type { Hotel } from '../types';
import { Badge } from './ui/Badge';

const currency = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
});

interface HotelCardProps {
  hotel: Hotel;
}

export function HotelCard({ hotel }: HotelCardProps) {
  const ratingDisplay = hotel.rating > 0 ? hotel.rating.toFixed(1) : '—';

  return (
    <Link className="flex flex-col overflow-hidden bg-noir-900 border border-white/[0.05] rounded-[1.25rem] transition-all duration-300 hover:border-gold-400/[0.15] hover:shadow-card hover:-translate-y-0.5" to={`/hotels/${hotel.id}`}>
      <div className="flex items-center justify-between gap-3 text-sm text-sand-300 pt-4 px-5">
        <span>
          {hotel.city}, {hotel.country}
        </span>
        {hotel.rating > 0 ? (
          <span className="text-gold-300 text-[0.85rem]">
            ★ {ratingDisplay}
          </span>
        ) : null}
      </div>

      <div className="flex flex-1 flex-col px-5 pt-3">
        <h3 className="font-serif text-xl text-sand-50 font-semibold leading-tight mb-2 line-clamp-2">{hotel.name}</h3>
        <p className="text-sm text-sand-300 leading-relaxed line-clamp-2">
          {hotel.description?.trim() || 'A refined stay for travelers who value detail.'}
        </p>
      </div>

      {hotel.amenities.length > 0 ? (
        <div className="flex flex-wrap gap-1.5 px-5 pt-3">
          {hotel.amenities.slice(0, 3).map((amenity) => (
            <Badge key={amenity} variant="gold">
              {amenity}
            </Badge>
          ))}
          {hotel.amenities.length > 3 ? (
            <Badge variant="neutral">+{hotel.amenities.length - 3}</Badge>
          ) : null}
        </div>
      ) : null}

      <div className="flex items-center justify-between gap-4 px-5 py-4 mt-auto border-t border-white/[0.04] max-md:flex-col max-md:items-start">
        <div>
          <div className="text-sand-400 text-[0.6rem] font-semibold tracking-[0.16em] uppercase">from</div>
          <strong className="text-xl font-semibold text-gold-200">
            {hotel.minPricePerNight ? currency.format(hotel.minPricePerNight) : 'On request'}
          </strong>
        </div>
        <span className="text-sm text-sand-400">
          {hotel.totalReviews} {hotel.totalReviews === 1 ? 'review' : 'reviews'}
        </span>
      </div>
    </Link>
  );
}
