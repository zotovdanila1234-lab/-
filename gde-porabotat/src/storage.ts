import type { Place } from './types';

/** Старое хранилище списка: используется только для переноса в Supabase. */
const LEGACY_KEY = 'workplaces.v1';
const BACKUP_KEY = 'workplaces.v1.migrated';
const SEEDED_KEY = 'workplaces.seeded.v1';
const PENDING_SIGNUP_KEY = 'workplaces.pendingSignup.v1';

function isPlace(value: unknown): value is Place {
  if (typeof value !== 'object' || value === null) return false;
  const p = value as Record<string, unknown>;
  return (
    typeof p.id === 'string' &&
    p.id.trim() !== '' &&
    typeof p.name === 'string' &&
    p.name.trim() !== '' &&
    typeof p.address === 'string' &&
    p.address.trim() !== '' &&
    typeof p.mapUrl === 'string' &&
    typeof p.hours === 'string' &&
    typeof p.wifi === 'number' &&
    Number.isInteger(p.wifi) &&
    p.wifi >= 0 &&
    p.wifi <= 5 &&
    (p.outlets === 'none' || p.outlets === 'few' || p.outlets === 'many') &&
    typeof p.noise === 'number' &&
    Number.isInteger(p.noise) &&
    p.noise >= 1 &&
    p.noise <= 5 &&
    typeof p.seats === 'number' &&
    Number.isInteger(p.seats) &&
    p.seats >= 1 &&
    p.seats <= 5 &&
    typeof p.crowded === 'number' &&
    Number.isInteger(p.crowded) &&
    p.crowded >= 1 &&
    p.crowded <= 5 &&
    (p.price === null || typeof p.price === 'number') &&
    typeof p.createdAt === 'string'
  );
}

function normalizePrice(price: number | null): number | null {
  if (price === null) return null;
  if (!Number.isFinite(price) || price < 0) return null;
  return price;
}

/**
 * Список из старого localStorage или null, если ключа нет.
 * Битые записи отбрасываются; демо-данные здесь не подставляются.
 */
export function loadLegacyPlaces(): Place[] | null {
  let raw: string | null;
  try {
    raw = localStorage.getItem(LEGACY_KEY);
  } catch {
    return null;
  }
  if (raw === null) return null;

  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return null;
    const seen = new Set<string>();
    return parsed.filter(isPlace).filter((place) => {
      if (seen.has(place.id)) return false;
      seen.add(place.id);
      return true;
    }).map((place) => ({ ...place, price: normalizePrice(place.price) }));
  } catch {
    return null;
  }
}

/** Сохраняет копию старого списка и убирает исходный ключ после успешного переноса. */
export function archiveLegacyPlaces(): void {
  try {
    const raw = localStorage.getItem(LEGACY_KEY);
    if (raw === null) return;
    localStorage.setItem(BACKUP_KEY, raw);
    localStorage.removeItem(LEGACY_KEY);
  } catch {
    // Без localStorage перенос всё равно уже произошёл в базе.
  }
}

/** Демо-места добавляются один раз на аккаунт, чтобы после удаления всех мест они не вернулись. */
export function wasSeeded(email: string): boolean {
  try {
    return localStorage.getItem(SEEDED_KEY) === email;
  } catch {
    return false;
  }
}

export function markSeeded(email: string): void {
  try {
    localStorage.setItem(SEEDED_KEY, email);
  } catch {
    // Не критично: в худшем случае демо-места добавятся повторно.
  }
}

export function loadPendingSignupEmail(): string {
  try {
    return localStorage.getItem(PENDING_SIGNUP_KEY) ?? '';
  } catch {
    return '';
  }
}

export function savePendingSignupEmail(email: string): void {
  try {
    if (email === '') {
      localStorage.removeItem(PENDING_SIGNUP_KEY);
      return;
    }
    localStorage.setItem(PENDING_SIGNUP_KEY, email);
  } catch {
    // Без localStorage подтверждение просто не переживёт перезагрузку.
  }
}
