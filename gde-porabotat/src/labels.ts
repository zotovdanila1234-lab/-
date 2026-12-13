export const NOISE_LABELS: Record<number, string> = {
  1: 'тихо',
  2: 'скорее тихо',
  3: 'средне',
  4: 'шумновато',
  5: 'шумно',
};

export const SEATS_LABELS: Record<number, string> = {
  1: 'мало мест',
  2: 'небольшой выбор',
  3: 'нормально',
  4: 'много мест',
  5: 'очень много мест',
};

export const CROWDED_LABELS: Record<number, string> = {
  1: 'свободно',
  2: 'почти пусто',
  3: 'средне',
  4: 'людно',
  5: 'забито',
};

export const WIFI_LABELS: Record<number, string> = {
  0: 'нет',
  1: 'еле ловит',
  2: 'слабый',
  3: 'нормальный',
  4: 'хороший',
  5: 'отличный',
};

export function outletsLabel(outlets: 'none' | 'few' | 'many'): string {
  if (outlets === 'none') return 'нет';
  if (outlets === 'few') return 'мало';
  return 'много';
}

export function priceLabel(price: number | null): string {
  if (price === null || !Number.isFinite(price) || price < 0) return 'Бесплатно';
  return `${price.toLocaleString('ru-RU')} ₽`;
}
