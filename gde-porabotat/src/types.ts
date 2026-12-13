export type Outlets = 'none' | 'few' | 'many';

export interface Place {
  id: string;
  name: string;
  address: string;
  mapUrl: string;
  hours: string;
  /** 0 — Wi-Fi нет, 1–5 — качество */
  wifi: number;
  outlets: Outlets;
  /** 1 — тихо, 5 — шумно */
  noise: number;
  /** 1 — мало мест, 5 — много */
  seats: number;
  /** 1 — свободно, 5 — забито */
  crowded: number;
  /** null — бесплатно, число — средний чек в рублях */
  price: number | null;
  createdAt: string;
}

export type PlaceInput = Omit<Place, 'id' | 'createdAt'>;

export interface FilterState {
  query: string;
  wifi: boolean;
  outlets: boolean;
  quiet: boolean;
  free: boolean;
  notCrowded: boolean;
}

export type SortKey = 'name' | 'quiet' | 'crowded' | 'price';

export const EMPTY_FILTERS: FilterState = {
  query: '',
  wifi: false,
  outlets: false,
  quiet: false,
  free: false,
  notCrowded: false,
};

export function isFilterActive(filters: FilterState): boolean {
  return (
    filters.query.trim() !== '' ||
    filters.wifi ||
    filters.outlets ||
    filters.quiet ||
    filters.free ||
    filters.notCrowded
  );
}
