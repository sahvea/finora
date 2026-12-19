import { useState } from 'react';

import { applyFilters, hasFilters, type HistoryFilters } from '@/features/history/filters';
import { useEntryCard } from '@/features/entries/useEntryCard';
import { MonthSwitcher } from '@/features/home/MonthSwitcher';
import { CATEGORIES } from '@/shared/categories';
import type { CurrencyCode } from '@/shared/currencies';
import { dayTitle } from '@/shared/date';
import { entryTitle } from '@/shared/entryLabels';
import { SortIcon } from '@/shared/icons';
import { formatMinor, formatSignedMinor } from '@/shared/money';
import type { EntryWithId } from '@/shared/types';
import { Dropdown, type DropdownOption } from '@/shared/ui/Dropdown';

type SortColumn = 'date' | 'amount';

type Sort = { column: SortColumn; direction: 'asc' | 'desc' } | null;

type Props = {
  month: string;
  onMonth: (month: string) => void;
  entries: EntryWithId[];
  baseCurrency: CurrencyCode;
  tagTitles: Record<string, string>;
  filters: HistoryFilters;
  onFilters: (filters: HistoryFilters) => void;
  onCategory: (categoryId: string) => void;
  onReset: () => void;
  categoryOptions: DropdownOption[];
  tagOptions: DropdownOption[];
  memberOptions: DropdownOption[];
};

export const HistoryDesktop = ({
  month,
  onMonth,
  entries,
  baseCurrency,
  tagTitles,
  filters,
  onFilters,
  onCategory,
  onReset,
  categoryOptions,
  tagOptions,
  memberOptions,
}: Props) => {
  const [sort, setSort] = useState<Sort>(null);
  const { open, card } = useEntryCard(baseCurrency, tagTitles);

  const found = applyFilters(entries, filters, tagTitles);
  const spent = found
    .filter((entry) => entry.type === 'expense')
    .reduce((sum, entry) => sum + entry.baseAmountMinor, 0);
  const income = found
    .filter((entry) => entry.type === 'income')
    .reduce((sum, entry) => sum + entry.baseAmountMinor, 0);

  const sorted =
    sort === null
      ? found
      : [...found].sort((first, second) => {
          const step =
            sort.column === 'amount'
              ? first.baseAmountMinor - second.baseAmountMinor
              : first.date.localeCompare(second.date);

          return sort.direction === 'desc' ? -step : step;
        });

  const sortBy = (column: SortColumn) => {
    setSort((state) => {
      if (state === null || state.column !== column) {
        return { column, direction: 'desc' };
      }

      return state.direction === 'desc' ? { column, direction: 'asc' } : null;
    });
  };

  const directionOf = (column: SortColumn) =>
    sort !== null && sort.column === column ? sort.direction : null;

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
      <div className="mx-auto w-full max-w-1400 shrink-0 px-40 pt-28">
        <div className="flex h-36 items-center justify-between gap-20">
          <div className="text-28 leading-36 font-semibold tracking-tight">История</div>
          <MonthSwitcher month={month} onChange={onMonth} framed />
        </div>

        <div className="mt-26 flex flex-wrap gap-40">
          {[
            { label: 'Потрачено', value: formatMinor(spent, baseCurrency), tone: '' },
            { label: 'Операций', value: String(found.length), tone: '' },
            {
              label: 'Приход',
              value:
                income === 0
                  ? formatMinor(0, baseCurrency)
                  : formatSignedMinor(income, baseCurrency),
              tone: income > 0 ? 'text-positive' : '',
            },
          ].map((stat) => (
            <div key={stat.label} className="min-w-150 flex-1">
              <div className="text-13 text-ink-subtle">{stat.label}</div>
              <div className={`tabular mt-6 text-24 font-semibold tracking-tight ${stat.tone}`}>
                {stat.value}
              </div>
            </div>
          ))}
        </div>

        <div className="mt-28 flex flex-wrap items-center gap-10">
          <div className="flex h-44 min-w-200 flex-2 items-center gap-10 rounded-md border border-border px-14 focus-within:border-ink-faint">
            <svg
              width="16"
              height="16"
              viewBox="0 0 18 18"
              fill="none"
              aria-hidden="true"
              className="shrink-0 text-ink-faint"
            >
              <circle cx="8" cy="8" r="5.4" stroke="currentColor" strokeWidth="1.5" />
              <path
                d="M12.2 12.2 16 16"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            </svg>
            <input
              value={filters.search}
              onChange={(event) => onFilters({ ...filters, search: event.target.value })}
              placeholder="Поиск"
              aria-label="Поиск по тратам"
              className="min-w-0 flex-1 text-15 outline-none"
            />
          </div>

          <Dropdown
            label="Категория"
            value={filters.categoryId}
            options={categoryOptions}
            onPick={onCategory}
            size="field"
          />
          <Dropdown
            label="Тег"
            value={filters.tagId}
            options={tagOptions}
            onPick={(tagId) => onFilters({ ...filters, tagId })}
            size="field"
          />
          <Dropdown
            label="Участник"
            value={filters.memberId}
            options={memberOptions}
            onPick={(memberId) => onFilters({ ...filters, memberId })}
            size="field"
          />

          <button
            type="button"
            onClick={onReset}
            disabled={!hasFilters(filters)}
            className={`h-44 shrink-0 rounded-md px-14 text-15 ${
              hasFilters(filters) ? 'text-ink-subtle hover:text-foreground' : 'text-ink-faint'
            }`}
          >
            Сбросить
          </button>
        </div>
      </div>

      <div className="mx-auto min-h-0 w-full max-w-1400 flex-1 overflow-y-auto px-40 pb-40">
        <div className="sticky top-0 flex items-center gap-16 border-b border-border bg-background pt-28 pb-10 text-12 text-ink-subtle">
          <button
            type="button"
            onClick={() => sortBy('date')}
            aria-label="Сортировать по дате"
            className={`flex w-110 shrink-0 items-center gap-6 hover:text-foreground ${
              directionOf('date') ? 'text-foreground' : ''
            }`}
          >
            Дата
            <SortIcon direction={directionOf('date')} />
          </button>
          <div className="min-w-0 flex-2">Название</div>
          <div className="w-140 shrink-0">Категория</div>
          <div className="w-140 shrink-0">Тег</div>
          <div className="w-100 shrink-0">Кто платил</div>
          <button
            type="button"
            onClick={() => sortBy('amount')}
            aria-label="Сортировать по сумме"
            className={`flex w-120 shrink-0 items-center justify-end gap-6 hover:text-foreground ${
              directionOf('amount') ? 'text-foreground' : ''
            }`}
          >
            Сумма
            <SortIcon direction={directionOf('amount')} />
          </button>
        </div>

        {sorted.length === 0 ? (
          <div className="flex flex-col items-center gap-10 pt-48 text-center">
            <div className="text-16 font-medium">
              {hasFilters(filters) ? 'Ничего не найдено' : 'В этом месяце трат нет'}
            </div>
            <div className="text-14 text-ink-subtle">
              {hasFilters(filters)
                ? 'Попробуйте снять фильтры или выбрать другой месяц'
                : 'Добавьте первую трату на главной'}
            </div>
            {hasFilters(filters) ? (
              <button
                type="button"
                onClick={onReset}
                className="mt-6 h-38 rounded-md border border-border px-14 text-14 hover:border-ink-faint"
              >
                Сбросить фильтры
              </button>
            ) : null}
          </div>
        ) : (
          sorted.map((entry) => (
            <button
              key={entry.id}
              type="button"
              onClick={() => open(entry)}
              className="flex w-full items-center gap-16 border-b border-border-soft py-12 text-left text-15"
            >
              <div className="w-110 shrink-0 text-ink-subtle">{dayTitle(entry.date)}</div>
              <div className="min-w-0 flex-2 truncate font-medium">{entryTitle(entry)}</div>
              <div className="w-140 shrink-0 truncate text-14 text-ink-subtle">
                {entry.type === 'income'
                  ? 'Пополнение'
                  : entry.categoryId
                    ? CATEGORIES[entry.categoryId].title
                    : '—'}
              </div>
              <div className="w-140 shrink-0 truncate text-14 text-ink-subtle">
                {entry.tagId ? (tagTitles[entry.tagId] ?? '—') : '—'}
              </div>
              <div className="w-100 shrink-0 truncate text-14 text-ink-subtle">
                {entry.authorName}
              </div>
              <div
                className={`tabular w-120 shrink-0 text-right font-medium ${
                  entry.type === 'income' ? 'text-positive' : ''
                }`}
              >
                {entry.type === 'income' ? '+' : '−'}
                {formatMinor(entry.baseAmountMinor, baseCurrency)}
              </div>
            </button>
          ))
        )}
      </div>

      {card}
    </div>
  );
};
