import { useMemo, useState } from 'react';

import { useBudgetContext } from '@/features/budget/useBudgetContext';
import { useMembers } from '@/features/budget/useMembers';
import { useOrderedCategories } from '@/features/budget/useOrderedCategories';
import { useMonthEntries } from '@/features/entries/useMonthEntries';
import { HistoryDesktop } from '@/features/history/HistoryDesktop';
import { HistoryMobile } from '@/features/history/HistoryMobile';
import { EMPTY_FILTERS, type HistoryFilters } from '@/features/history/filters';
import { useTags } from '@/features/tags/useTags';
import { currentMonth } from '@/shared/date';
import { useMediaQuery } from '@/shared/useMediaQuery';

export const HistoryPage = () => {
  const { budgetId, budget, error } = useBudgetContext();
  const [month, setMonth] = useState(currentMonth());
  const [filters, setFilters] = useState<HistoryFilters>(EMPTY_FILTERS);
  const { entries, error: entriesError } = useMonthEntries(budgetId, month);
  const tags = useTags(budgetId);
  const members = useMembers(budgetId);
  const wide = useMediaQuery('(min-width: 768px)');

  const tagTitles = useMemo(
    () => Object.fromEntries(tags.map((tag) => [tag.id, tag.title])),
    [tags],
  );

  const categoryOptions = useOrderedCategories().map((category) => ({
    value: category.id,
    title: category.title,
  }));

  const tagOptions = tags
    .filter((tag) => filters.categoryId === '' || tag.categoryId === filters.categoryId)
    .map((tag) => ({ value: tag.id, title: tag.title }));

  const resetFilters = () => setFilters(EMPTY_FILTERS);

  const memberOptions = members.map((member) => ({ value: member.id, title: member.name }));

  if (error ?? entriesError) {
    return (
      <div className="flex flex-1 flex-col gap-10 px-20 pt-safe">
        <div className="text-17 font-semibold">Не удалось открыть историю</div>
        <div className="text-13 text-ink-subtle">{error ?? entriesError}</div>
      </div>
    );
  }

  if (!budgetId || !budget) {
    return <div className="flex flex-1 items-center justify-center text-14 text-ink-faint">…</div>;
  }

  const pickCategory = (categoryId: string) => {
    const pickedTag = tags.find((tag) => tag.id === filters.tagId);
    const keepTag =
      filters.tagId === '' || categoryId === '' || pickedTag?.categoryId === categoryId;

    setFilters({ ...filters, categoryId, tagId: keepTag ? filters.tagId : '' });
  };

  const shared = {
    month,
    onMonth: setMonth,
    entries,
    baseCurrency: budget.baseCurrency,
    tagTitles,
    filters,
    onFilters: setFilters,
    onCategory: pickCategory,
    onReset: resetFilters,
    categoryOptions,
    tagOptions,
    memberOptions,
  };

  return wide ? <HistoryDesktop {...shared} /> : <HistoryMobile {...shared} />;
};
