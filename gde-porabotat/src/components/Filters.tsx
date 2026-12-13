import type { FilterState, SortKey } from '../types';
import { isFilterActive } from '../types';

interface FiltersProps {
  value: FilterState;
  onChange: (value: FilterState) => void;
  sort: SortKey;
  onSortChange: (sort: SortKey) => void;
  onReset: () => void;
}

const CHIPS: { key: keyof Omit<FilterState, 'query'>; label: string; hint: string }[] = [
  { key: 'wifi', label: 'Wi-Fi', hint: 'Места с Wi-Fi (оценка выше 0)' },
  { key: 'outlets', label: 'Розетки', hint: 'Есть розетки (не «нет»)' },
  { key: 'quiet', label: 'Тихо (шум ≤ 2)', hint: 'Шум не выше 2 из 5' },
  { key: 'free', label: 'Бесплатно', hint: 'Цена «бесплатно»' },
  { key: 'notCrowded', label: 'Не забито (≤ 2)', hint: 'Загруженность не выше 2 из 5' },
];

export default function Filters({ value, onChange, sort, onSortChange, onReset }: FiltersProps) {
  return (
    <section className="toolbar" aria-label="Поиск и фильтры">
      <input
        type="search"
        className="search"
        placeholder="Поиск по названию или адресу"
        aria-label="Поиск по названию или адресу"
        value={value.query}
        onChange={(event) => onChange({ ...value, query: event.target.value })}
      />

      <div className="chips" role="group" aria-label="Фильтры">
        {CHIPS.map((chip) => (
          <button
            key={chip.key}
            type="button"
            className={`chip${value[chip.key] ? ' chip--on' : ''}`}
            aria-pressed={value[chip.key]}
            title={chip.hint}
            onClick={() => onChange({ ...value, [chip.key]: !value[chip.key] })}
          >
            {chip.label}
          </button>
        ))}
        {isFilterActive(value) && (
          <button type="button" className="chip chip--reset" onClick={onReset}>
            Сбросить
          </button>
        )}
      </div>

      <label className="sort">
        <span>Сортировка</span>
        <select
          value={sort}
          onChange={(event) => onSortChange(event.target.value as SortKey)}
        >
          <option value="name">По названию</option>
          <option value="quiet">Сначала тихие</option>
          <option value="crowded">Сначала свободные</option>
          <option value="price">Сначала бесплатные</option>
        </select>
      </label>
    </section>
  );
}
