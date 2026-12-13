import type { Place } from '../types';
import { outletsLabel, priceLabel } from '../labels';

interface PlaceCardProps {
  place: Place;
  onOpen: (place: Place) => void;
}

export default function PlaceCard({ place, onOpen }: PlaceCardProps) {
  return (
    <button type="button" className="card" onClick={() => onOpen(place)}>
      <span className="card__head">
        <span className="card__name">{place.name}</span>
        <span className="card__price">{priceLabel(place.price)}</span>
      </span>
      <span className="card__address">{place.address}</span>

      <span className="badges">
        <span className="badge">
          <span className="badge__label">Wi-Fi</span>{' '}
          <span className="badge__value">{place.wifi === 0 ? 'нет' : `${place.wifi}/5`}</span>
        </span>
        <span className="badge">
          <span className="badge__label">Розетки:</span>{' '}
          <span className="badge__value">{outletsLabel(place.outlets)}</span>
        </span>
        <span className="badge">
          <span className="badge__label">Шум</span>{' '}
          <span className="badge__value">{place.noise}/5</span>
        </span>
        <span className="badge">
          <span className="badge__label">Загруженность</span>{' '}
          <span className="badge__value">{place.crowded}/5</span>
        </span>
      </span>

      {place.hours !== '' && <span className="card__hours">{place.hours}</span>}
    </button>
  );
}
