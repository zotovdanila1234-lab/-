import type { Place } from '../types';
import Modal from './Modal';
import {
  CROWDED_LABELS,
  NOISE_LABELS,
  SEATS_LABELS,
  WIFI_LABELS,
  outletsLabel,
  priceLabel,
} from '../labels';

interface PlaceModalProps {
  place: Place;
  onClose: () => void;
  onEdit: () => void;
  onDelete: () => void;
}

export default function PlaceModal({ place, onClose, onEdit, onDelete }: PlaceModalProps) {
  return (
    <Modal title={place.name} onClose={onClose}>
      <p className="modal__subtitle">{place.address}</p>

      <dl className="details">
        <div>
          <dt>Часы работы</dt>
          <dd>{place.hours !== '' ? place.hours : 'не указаны'}</dd>
        </div>
        <div>
          <dt>Wi-Fi</dt>
          <dd>
            {place.wifi === 0
              ? 'нет'
              : `${place.wifi} из 5 — ${WIFI_LABELS[place.wifi]}`}
          </dd>
        </div>
        <div>
          <dt>Розетки</dt>
          <dd>{outletsLabel(place.outlets)}</dd>
        </div>
        <div>
          <dt>Шум</dt>
          <dd>
            {place.noise} из 5 — {NOISE_LABELS[place.noise]}
          </dd>
        </div>
        <div>
          <dt>Места</dt>
          <dd>
            {place.seats} из 5 — {SEATS_LABELS[place.seats]}
          </dd>
        </div>
        <div>
          <dt>Загруженность</dt>
          <dd>
            {place.crowded} из 5 — {CROWDED_LABELS[place.crowded]}
          </dd>
        </div>
        <div>
          <dt>Цена</dt>
          <dd>{place.price === null ? 'бесплатно' : `${priceLabel(place.price)} — средний чек`}</dd>
        </div>
      </dl>

      {place.mapUrl !== '' && (
        <p>
          <a className="link" href={place.mapUrl} target="_blank" rel="noreferrer">
            Открыть на карте ↗
          </a>
        </p>
      )}

      <div className="actions">
        <button type="button" className="btn btn--primary" onClick={onEdit}>
          Редактировать
        </button>
        <button type="button" className="btn btn--danger" onClick={onDelete}>
          Удалить
        </button>
        <button type="button" className="btn btn--ghost" onClick={onClose}>
          Закрыть
        </button>
      </div>
    </Modal>
  );
}
