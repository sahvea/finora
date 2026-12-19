import { CATEGORIES, CATEGORY_LIST, type CategoryId } from '@/shared/categories';
import { monthOf } from '@/shared/date';
import type { EntryWithId } from '@/shared/types';

export type Share = {
  key: string;
  title: string;
  sum: number;
  share: number;
};

export const expensesOf = (entries: EntryWithId[], month?: string) =>
  entries.filter(
    (entry) => entry.type === 'expense' && (month === undefined || monthOf(entry.date) === month),
  );

export const sumOf = (entries: EntryWithId[]) =>
  entries.reduce((total, entry) => total + entry.baseAmountMinor, 0);

const toShares = (rows: { key: string; title: string; sum: number }[], total: number) =>
  rows
    .filter((row) => row.sum > 0)
    .map((row) => ({ ...row, share: total > 0 ? Math.round((row.sum / total) * 100) : 0 }))
    .sort((first, second) => second.sum - first.sum);

export const monthSeries = (entries: EntryWithId[], months: string[]) =>
  months.map((month) => ({ month, sum: sumOf(expensesOf(entries, month)) }));

export const categoryShares = (monthEntries: EntryWithId[]): Share[] => {
  const total = sumOf(monthEntries);

  return toShares(
    CATEGORY_LIST.map((category) => ({
      key: category.id,
      title: category.title,
      sum: sumOf(monthEntries.filter((entry) => entry.categoryId === category.id)),
    })),
    total,
  );
};

export const memberShares = (
  monthEntries: EntryWithId[],
  names: Record<string, string>,
): Share[] => {
  const total = sumOf(monthEntries);
  const authors = [...new Set(monthEntries.map((entry) => entry.authorUid))];

  return toShares(
    authors.map((uid) => ({
      key: uid,
      title:
        names[uid] ??
        monthEntries.find((entry) => entry.authorUid === uid)?.authorName ??
        'Участник',
      sum: sumOf(monthEntries.filter((entry) => entry.authorUid === uid)),
    })),
    total,
  );
};

export const tagShares = (
  monthEntries: EntryWithId[],
  tagTitles: Record<string, string>,
): Share[] => {
  const total = sumOf(monthEntries);
  const ids = [...new Set(monthEntries.map((entry) => entry.tagId).filter(Boolean))] as string[];

  const rows = ids.map((id) => ({
    key: id,
    title: tagTitles[id] ?? 'Тег',
    sum: sumOf(monthEntries.filter((entry) => entry.tagId === id)),
  }));

  const untagged = sumOf(monthEntries.filter((entry) => entry.tagId === null));

  return toShares(
    untagged > 0 ? [...rows, { key: '', title: 'без тега', sum: untagged }] : rows,
    total,
  );
};

export const topTags = (
  monthEntries: EntryWithId[],
  tagTitles: Record<string, string>,
  tagCategories: Record<string, CategoryId>,
  limit: number,
) =>
  tagShares(
    monthEntries.filter((entry) => entry.tagId !== null),
    tagTitles,
  )
    .slice(0, limit)
    .map((row) => ({
      ...row,
      category: tagCategories[row.key] ? CATEGORIES[tagCategories[row.key]].title : '',
    }));
