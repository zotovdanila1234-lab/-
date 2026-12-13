import { requireSupabase } from './lib/supabase';
import type { Outlets, Place, PlaceInput } from './types';
import { seedPlaces } from './seed';
import {
  archiveLegacyPlaces,
  loadLegacyPlaces,
  markSeeded,
  wasSeeded,
} from './storage';

const TABLE = 'places';
const COLUMNS = 'id,name,address,map_url,hours,wifi,outlets,noise,seats,crowded,price,created_at';

interface PlaceRow {
  id: string;
  name: string;
  address: string;
  map_url: string;
  hours: string;
  wifi: number;
  outlets: string;
  noise: number;
  seats: number;
  crowded: number;
  price: number | null;
  created_at: string;
}

function mapRow(row: PlaceRow): Place {
  return {
    id: row.id,
    name: row.name,
    address: row.address,
    mapUrl: row.map_url,
    hours: row.hours,
    wifi: row.wifi,
    outlets: row.outlets as Outlets,
    noise: row.noise,
    seats: row.seats,
    crowded: row.crowded,
    price: row.price,
    createdAt: row.created_at,
  };
}

function toRow(input: PlaceInput): Omit<PlaceRow, 'id' | 'created_at'> {
  return {
    name: input.name,
    address: input.address,
    map_url: input.mapUrl,
    hours: input.hours,
    wifi: input.wifi,
    outlets: input.outlets,
    noise: input.noise,
    seats: input.seats,
    crowded: input.crowded,
    price: input.price,
  };
}

function mapDbError(error: { code?: string; message: string }, action: string): Error {
  if (error.code === '42P01') {
    return new Error('Таблица мест не найдена — выполните SQL из supabase/migrations/0001_places.sql');
  }
  if (error.code === '42501') {
    return new Error('Нет доступа к таблице мест — проверьте права и RLS в Supabase');
  }
  if (error.code === 'PGRST301' || error.message.toLowerCase().includes('jwt')) {
    return new Error('Сессия истекла — войдите заново');
  }
  return new Error(`${action}: ${error.message}`);
}

async function fetchPlaces(): Promise<Place[]> {
  const client = requireSupabase();
  const { data, error } = await client
    .from(TABLE)
    .select(COLUMNS)
    .order('created_at', { ascending: true });
  if (error !== null) throw mapDbError(error, 'Не удалось загрузить места');
  return (data as PlaceRow[]).map(mapRow);
}

export async function insertPlace(input: PlaceInput): Promise<Place> {
  const client = requireSupabase();
  const { data, error } = await client
    .from(TABLE)
    .insert(toRow(input))
    .select(COLUMNS)
    .single();
  if (error !== null) throw mapDbError(error, 'Не удалось сохранить место');
  return mapRow(data as PlaceRow);
}

export async function updatePlace(id: string, input: PlaceInput): Promise<Place> {
  const client = requireSupabase();
  const { data, error } = await client
    .from(TABLE)
    .update(toRow(input))
    .eq('id', id)
    .select(COLUMNS)
    .single();
  if (error !== null) throw mapDbError(error, 'Не удалось сохранить место');
  return mapRow(data as PlaceRow);
}

export async function deletePlace(id: string): Promise<void> {
  const client = requireSupabase();
  const { error } = await client.from(TABLE).delete().eq('id', id);
  if (error !== null) throw mapDbError(error, 'Не удалось удалить место');
}

async function insertMany(places: Place[]): Promise<Place[]> {
  const client = requireSupabase();
  const rows = places.map((place) => ({ ...toRow(place), created_at: place.createdAt }));
  const { data, error } = await client.from(TABLE).insert(rows).select(COLUMNS);
  if (error !== null) throw mapDbError(error, 'Не удалось перенести места');
  return (data as PlaceRow[]).map(mapRow);
}

/**
 * Загружает список из Supabase. При первом входе переносит места из старого
 * localStorage, а если переносить нечего — один раз добавляет демо-места.
 */
export async function loadPlacesForUser(email: string): Promise<Place[]> {
  let places = await fetchPlaces();
  if (places.length > 0) return places;

  const legacy = loadLegacyPlaces();
  if (legacy !== null && legacy.length > 0) {
    places = await insertMany(legacy);
    archiveLegacyPlaces();
    return places;
  }

  if (!wasSeeded(email)) {
    places = await insertMany(seedPlaces());
    markSeeded(email);
    return places;
  }

  return places;
}

export { mapDbError };
