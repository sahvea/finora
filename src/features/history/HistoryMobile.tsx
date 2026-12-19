import { useState } from 'react';

import {
  applyFilters,
  dayTotal,
  groupByDay,
  hasFilters,
  type HistoryFilters,
} from '@/features/history/filters';
import { EntryRows } from '@/features/home/EntryRows';
import { useEntryCard } from '@/features/entries/useEntryCard';
import { MonthSwitcher } from '@/features/home/MonthSwitcher';
import type { CurrencyCode } from '@/shared/currencies';
import { dayTitle } from '@/shared/date';
import { CloseIcon, SearchIcon } from '@/shared/icons';
import { formatMinor, formatSignedMinor } from '@/shared/money';
import type { EntryWithId } from '@/shared/types';
import { Dropdown, type DropdownOption } from '@/shared/ui/Dropdown';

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

const STEP = 4;

export const HistoryMobile = ({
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
  const [visibleDays, setVisibleDays] = useState(STEP);
  const { open, card } = useEntryCard(baseCurrency, tagTitles);
  const [searching, setSearching] = useState(false);

  const found = applyFilters(entries, filters, tagTitles);
  const days = groupByDay(found);
  const shown = days.slice(0, visibleDays);
  const spent = found
    .filter((entry) => entry.type === 'expense')
    .reduce((sum, entry) => sum + entry.baseAmountMinor, 0);

  const closeSearch = () => {
    setSearching(false);
    onFilters({ ...filters, search: '' });
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex shrink-0 items-center justify-between px-20 pt-safe">
        <div className="text-20 font-semibold tracking-tight">История</div>
        <button
          type="button"
          onClick={() => (searching ? closeSearch() : setSearching(true))}
          aria-label={searching ? 'Закрыть поиск' : 'Поиск по тратам'}
          className="-mr-8 flex h-36 w-36 items-center justify-center"
        >
          {searching ? <CloseIcon /> : <SearchIcon />}
        </button>
      </div>

      {searching ? (
        <div className="shrink-0 px-20 pt-12">
          <div className="flex h-44 items-center gap-10 rounded-md border border-border px-14 focus-within:border-ink-faint">
            <SearchIcon className="shrink-0 text-ink-faint" />
            <input
              value={filters.search}
              onChange={(event) => onFilters({ ...filters, search: event.target.value })}
              placeholder="Поиск"
              aria-label="Поиск по тратам"
              autoFocus
              className="min-w-0 flex-1 text-16 outline-none"
            />
          </div>
        </div>
      ) : null}

      <div className="flex shrink-0 flex-wrap items-center gap-8 px-20 pt-12">
        <Dropdown
          label="Категория"
          value={filters.categoryId}
          options={categoryOptions}
          onPick={onCategory}
        />
        <Dropdown
          label="Тег"
          value={filters.tagId}
          options={tagOptions}
          onPick={(tagId) => onFilters({ ...filters, tagId })}
        />
        <Dropdown
          label="Участник"
          value={filters.memberId}
          options={memberOptions}
          onPick={(memberId) => onFilters({ ...filters, memberId })}
          align="right"
        />
        {hasFilters(filters) ? (
          <button type="button" onClick={onReset} className="h-36 px-4 text-14 text-ink-subtle">
            Сбросить
          </button>
        ) : null}
      </div>

      <div className="mx-20 mt-16 flex shrink-0 items-center justify-between border-b border-border pb-12">
        <MonthSwitcher month={month} onChange={onMonth} />
        <div className="tabular text-15 font-medium">{formatMinor(spent, baseCurrency)}</div>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto px-20 pb-16">
        {days.length === 0 ? (
          <div className="flex flex-col gap-10 pt-32 text-center">
            <div className="text-15 font-medium">
              {hasFilters(filters) ? 'Ничего не найдено' : 'В этом месяце трат нет'}
            </div>
            <div className="text-13 text-ink-subtle">
              {hasFilters(filters)
                ? 'Попробуйте снять фильтры или выбрать другой месяц'
                : 'Добавьте первую трату на главной'}
            </div>
            {hasFilters(filters) ? (
              <button
                type="button"
                onClick={onReset}
                className="mt-6 self-center rounded-md border border-border px-14 py-8 text-13"
              >
                Сбросить фильтры
              </button>
            ) : null}
          </div>
        ) : (
          <>
            {shown.map(({ day, rows }) => (
              <div key={day} className="pt-14">
                <div className="flex items-baseline justify-between pb-8 text-13 text-ink-subtle">
                  <span>{dayTitle(day)}</span>
                  <span className="tabular">{formatSignedMinor(dayTotal(rows), baseCurrency)}</span>
                </div>
                <EntryRows
                  entries={rows}
                  baseCurrency={baseCurrency}
                  tagTitles={tagTitles}
                  divided
                  onPick={open}
                />
              </div>
            ))}

            {days.length > shown.length ? (
              <button
                type="button"
                onClick={() => setVisibleDays((count) => count + STEP)}
                className="h-44 w-full border-t border-border-soft text-left text-14 text-ink-subtle"
              >
                Показать ещё
              </button>
            ) : null}
          </>
        )}
      </div>

      {card}
    </div>
  );
};
