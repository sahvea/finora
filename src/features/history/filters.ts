import { CATEGORIES } from '@/shared/categories';
import { entryMeta, entryTitle } from '@/shared/entryLabels';
import type { EntryWithId } from '@/shared/types';

export type HistoryFilters = {
  categoryId: string;
  tagId: string;
  memberId: string;
  search: string;
};

export const EMPTY_FILTERS: HistoryFilters = {
  categoryId: '',
  tagId: '',
  memberId: '',
  search: '',
};

export const hasFilters = (filters: HistoryFilters) =>
  filters.categoryId !== '' ||
  filters.tagId !== '' ||
  filters.memberId !== '' ||
  filters.search.trim() !== '';

export const applyFilters = (
  entries: EntryWithId[],
  filters: HistoryFilters,
  tagTitles: Record<string, string>,
) => {
  const needle = filters.search.trim().toLowerCase();

  return entries.filter((entry) => {
    if (filters.categoryId !== '' && entry.categoryId !== filters.categoryId) {
      return false;
    }

    if (filters.tagId !== '' && entry.tagId !== filters.tagId) {
      return false;
    }

    if (filters.memberId !== '' && entry.authorUid !== filters.memberId) {
      return false;
    }

    if (needle === '') {
      return true;
    }

    const haystack = [
      entryTitle(entry),
      entryMeta(entry, entry.tagId ? tagTitles[entry.tagId] : undefined),
      entry.categoryId ? CATEGORIES[entry.categoryId].title : '',
      entry.authorName,
    ]
      .join(' ')
      .toLowerCase();

    return haystack.includes(needle);
  });
};

export const groupByDay = (entries: EntryWithId[]) => {
  const days = [...new Set(entries.map((entry) => entry.date))];

  return days.map((day) => ({
    day,
    rows: entries.filter((entry) => entry.date === day),
  }));
};

export const dayTotal = (entries: EntryWithId[]) =>
  entries.reduce(
    (sum, entry) =>
      sum + (entry.type === 'income' ? entry.baseAmountMinor : -entry.baseAmountMinor),
    0,
  );
