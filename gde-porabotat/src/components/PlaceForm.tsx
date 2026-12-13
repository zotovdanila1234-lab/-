import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import type { Outlets, Place, PlaceInput } from '../types';
import Modal from './Modal';
import { CROWDED_LABELS, NOISE_LABELS, SEATS_LABELS, WIFI_LABELS } from '../labels';

interface PlaceFormProps {
  initial: Place | null;
  onSave: (input: PlaceInput) => Promise<void>;
  onCancel: () => void;
}

interface FormState {
  name: string;
  address: string;
  mapUrl: string;
  hours: string;
  wifi: number;
  outlets: Outlets;
  noise: number;
  seats: number;
  crowded: number;
  free: boolean;
  priceText: string;
}

interface FormErrors {
  name?: string;
  address?: string;
  price?: string;
}

const SCALE = [1, 2, 3, 4, 5];

function toFormState(place: Place | null): FormState {
  if (place === null) {
    return {
      name: '',
      address: '',
      mapUrl: '',
      hours: '',
      wifi: 3,
      outlets: 'few',
      noise: 3,
      seats: 3,
      crowded: 3,
      free: true,
      priceText: '',
    };
  }
  return {
    name: place.name,
    address: place.address,
    mapUrl: place.mapUrl,
    hours: place.hours,
    wifi: place.wifi,
    outlets: place.outlets,
    noise: place.noise,
    seats: place.seats,
    crowded: place.crowded,
    free: place.price === null,
    priceText: place.price === null ? '' : String(place.price),
  };
}

function normalizeUrl(value: string): string {
  const trimmed = value.trim();
  if (trimmed === '') return '';
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

export default function PlaceForm({ initial, onSave, onCancel }: PlaceFormProps) {
  const [form, setForm] = useState<FormState>(() => toFormState(initial));
  const [errors, setErrors] = useState<FormErrors>({});
  const [dirty, setDirty] = useState(false);
  const [showLeaveConfirm, setShowLeaveConfirm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  useEffect(() => {
    if (!showLeaveConfirm) return;
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.stopPropagation();
        setShowLeaveConfirm(false);
      }
    };
    document.addEventListener('keydown', handleKey, true);
    return () => document.removeEventListener('keydown', handleKey, true);
  }, [showLeaveConfirm]);

  const update = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => ({ ...prev, [key]: undefined }));
    setDirty(true);
  };

  const requestClose = () => {
    if (dirty) {
      setShowLeaveConfirm(true);
    } else {
      onCancel();
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (saving) return;
    const nextErrors: FormErrors = {};

    if (form.name.trim() === '') nextErrors.name = 'Укажите название';
    if (form.address.trim() === '') nextErrors.address = 'Укажите адрес';

    let price: number | null = null;
    if (!form.free) {
      const parsed = Number(form.priceText.replace(',', '.'));
      if (form.priceText.trim() === '' || !Number.isFinite(parsed) || parsed < 0) {
        nextErrors.price = 'Введите сумму в рублях';
      } else {
        price = Math.round(parsed);
      }
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setSaving(true);
    setSaveError(null);
    try {
      await onSave({
        name: form.name.trim(),
        address: form.address.trim(),
        mapUrl: normalizeUrl(form.mapUrl),
        hours: form.hours.trim(),
        wifi: form.wifi,
        outlets: form.outlets,
        noise: form.noise,
        seats: form.seats,
        crowded: form.crowded,
        price,
      });
    } catch (reason: unknown) {
      setSaveError(reason instanceof Error ? reason.message : 'Не удалось сохранить место');
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <Modal
        title={initial === null ? 'Новое место' : 'Редактировать место'}
        onClose={requestClose}
        blockClose={showLeaveConfirm}
      >
        <form className="form" onSubmit={handleSubmit} noValidate>
          <label className="field">
            <span>Название *</span>
            <input
              type="text"
              value={form.name}
              maxLength={80}
              autoFocus
              onChange={(event) => update('name', event.target.value)}
            />
            {errors.name && <em className="field__error">{errors.name}</em>}
          </label>

          <label className="field">
            <span>Адрес *</span>
            <input
              type="text"
              value={form.address}
              maxLength={160}
              onChange={(event) => update('address', event.target.value)}
            />
            {errors.address && <em className="field__error">{errors.address}</em>}
          </label>

          <label className="field">
            <span>Ссылка на карту</span>
            <input
              type="text"
              value={form.mapUrl}
              placeholder="yandex.ru/maps/..."
              onChange={(event) => update('mapUrl', event.target.value)}
            />
          </label>

          <label className="field">
            <span>Часы работы</span>
            <input
              type="text"
              value={form.hours}
              placeholder="09:00–21:00"
              maxLength={60}
              onChange={(event) => update('hours', event.target.value)}
            />
          </label>

          <div className="form__row">
            <label className="field">
              <span>Wi-Fi</span>
              <select value={form.wifi} onChange={(event) => update('wifi', Number(event.target.value))}>
                {[0, ...SCALE].map((value) => (
                  <option key={value} value={value}>
                    {value === 0 ? 'Нет' : `${value} — ${WIFI_LABELS[value]}`}
                  </option>
                ))}
              </select>
            </label>

            <label className="field">
              <span>Розетки</span>
              <select
                value={form.outlets}
                onChange={(event) => update('outlets', event.target.value as Outlets)}
              >
                <option value="none">Нет</option>
                <option value="few">Мало</option>
                <option value="many">Много</option>
              </select>
            </label>
          </div>

          <div className="form__row">
            <label className="field">
              <span>Шум</span>
              <select value={form.noise} onChange={(event) => update('noise', Number(event.target.value))}>
                {SCALE.map((value) => (
                  <option key={value} value={value}>
                    {value} — {NOISE_LABELS[value]}
                  </option>
                ))}
              </select>
            </label>

            <label className="field">
              <span>Места</span>
              <select value={form.seats} onChange={(event) => update('seats', Number(event.target.value))}>
                {SCALE.map((value) => (
                  <option key={value} value={value}>
                    {value} — {SEATS_LABELS[value]}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <label className="field">
            <span>Загруженность (ваша оценка)</span>
            <select
              value={form.crowded}
              onChange={(event) => update('crowded', Number(event.target.value))}
            >
              {SCALE.map((value) => (
                <option key={value} value={value}>
                  {value} — {CROWDED_LABELS[value]}
                </option>
              ))}
            </select>
          </label>

          <fieldset className="fieldset">
            <legend>Цена</legend>
            <label className="radio">
              <input
                type="radio"
                name="price-mode"
                checked={form.free}
                onChange={() => update('free', true)}
              />
              Бесплатно
            </label>
            <label className="radio">
              <input
                type="radio"
                name="price-mode"
                checked={!form.free}
                onChange={() => update('free', false)}
              />
              Средний чек
            </label>
            {!form.free && (
              <input
                type="number"
                className="price-input"
                min={0}
                step={50}
                placeholder="500"
                value={form.priceText}
                onChange={(event) => update('priceText', event.target.value)}
              />
            )}
            {errors.price && <em className="field__error">{errors.price}</em>}
          </fieldset>

          {saveError !== null && (
            <p className="field__error" role="alert">
              {saveError}
            </p>
          )}

          <div className="actions">
            <button type="submit" className="btn btn--primary" disabled={saving}>
              {saving ? 'Сохраняем…' : 'Сохранить'}
            </button>
            <button type="button" className="btn btn--ghost" onClick={onCancel} disabled={saving}>
              Отмена
            </button>
          </div>
        </form>
      </Modal>

      {showLeaveConfirm && (
        <div
          className="overlay overlay--confirm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setShowLeaveConfirm(false);
          }}
        >
          <div
            className="modal modal--confirm"
            role="alertdialog"
            aria-modal="true"
            aria-label="Отменить изменения?"
          >
            <h2 className="modal__title">Отменить изменения?</h2>
            <p className="modal__subtitle">Введённые данные не будут сохранены.</p>
            <div className="actions">
              <button type="button" className="btn btn--primary" onClick={() => setShowLeaveConfirm(false)}>
                Остаться в форме
              </button>
              <button type="button" className="btn btn--danger" onClick={onCancel}>
                Отменить изменения
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
