import { useMemo } from 'react';

import { useMembers } from '@/features/budget/useMembers';
import { useRangeEntries } from '@/features/entries/useRangeEntries';
import { useTags } from '@/features/tags/useTags';
import { expensesOf, monthSeries, sumOf } from '@/features/stats/stats';
import type { CategoryId } from '@/shared/categories';
import { countedDays, monthOf, monthsOfYear, shiftMonth } from '@/shared/date';

type Excluded = {
  categories: string[];
  tags: string[];
};

export const useStatsData = (
  budgetId: string | null,
  year: number,
  month: string,
  excluded: Excluded,
) => {
  const months = useMemo(() => monthsOfYear(year), [year]);
  const { entries: loaded, error } = useRangeEntries(budgetId, `${year - 1}-12`, `${year}-12`);
  const tags = useTags(budgetId);
  const members = useMembers(budgetId);

  const tagTitles = useMemo(
    () => Object.fromEntries(tags.map((tag) => [tag.id, tag.title])),
    [tags],
  );

  const tagCategories = useMemo(
    () =>
      Object.fromEntries(tags.map((tag) => [tag.id, tag.categoryId])) as Record<string, CategoryId>,
    [tags],
  );

  const memberNames = useMemo(
    () => Object.fromEntries(members.map((member) => [member.id, member.name])),
    [members],
  );

  const entries = useMemo(
    () =>
      loaded.filter(
        (entry) =>
          !excluded.categories.includes(entry.categoryId ?? '') &&
          !excluded.tags.includes(entry.tagId ?? ''),
      ),
    [loaded, excluded.categories, excluded.tags],
  );

  const series = useMemo(() => monthSeries(entries, months), [entries, months]);
  const monthExpenses = useMemo(() => expensesOf(entries, month), [entries, month]);

  const previousMonth = shiftMonth(month, -1);
  const spent = sumOf(monthExpenses);
  const previousSpent = sumOf(expensesOf(entries, previousMonth));
  const hasPrevious = entries.some((entry) => monthOf(entry.date) === previousMonth);
  const operations = entries.filter((entry) => monthOf(entry.date) === month).length;

  return {
    entries,
    error,
    months,
    series,
    monthExpenses,
    spent,
    previousMonth,
    delta: hasPrevious ? spent - previousSpent : null,
    operations,
    perDay: Math.round(spent / countedDays(month)),
    tagTitles,
    tagCategories,
    memberNames,
  };
};
