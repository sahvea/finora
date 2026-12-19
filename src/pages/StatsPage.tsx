import { useState } from 'react';
import { useNavigate } from 'react-router';

import { useBudgetContext } from '@/features/budget/useBudgetContext';
import { StatsDesktop } from '@/features/stats/StatsDesktop';
import { StatsMobile } from '@/features/stats/StatsMobile';
import { categoryShares, memberShares, tagShares, topTags } from '@/features/stats/stats';
import { useStatsData } from '@/features/stats/useStatsData';
import { CATEGORY_LIST } from '@/shared/categories';
import { currentMonth, yearOf } from '@/shared/date';
import { useMediaQuery } from '@/shared/useMediaQuery';

export const StatsPage = () => {
  const { budgetId, budget, error } = useBudgetContext();
  const [month, setMonth] = useState(currentMonth());
  const wide = useMediaQuery('(min-width: 768px)');
  const navigate = useNavigate();

  const year = yearOf(month);
  const pickYear = (next: number) => setMonth(`${next}-${month.slice(5, 7)}`);
  const data = useStatsData(budgetId, year, month, {
    categories: budget?.excludedCategories ?? [],
    tags: budget?.excludedTags ?? [],
  });
  const baseCurrency = budget?.baseCurrency ?? 'EUR';

  if (error ?? data.error) {
    return (
      <div className="flex flex-1 flex-col gap-10 px-20 pt-safe">
        <div className="text-17 font-semibold">Не удалось открыть статистику</div>
        <div className="text-13 text-ink-subtle">{error ?? data.error}</div>
      </div>
    );
  }

  if (!budgetId || !budget) {
    return <div className="flex flex-1 items-center justify-center text-14 text-ink-faint">…</div>;
  }

  const categories = categoryShares(data.monthExpenses);
  const members = memberShares(data.monthExpenses, data.memberNames);
  const tags = topTags(data.monthExpenses, data.tagTitles, data.tagCategories, wide ? 5 : 6);

  const categoryTags = Object.fromEntries(
    CATEGORY_LIST.map((category) => [
      category.id,
      tagShares(
        data.monthExpenses.filter((entry) => entry.categoryId === category.id),
        data.tagTitles,
      ),
    ]),
  );

  const shared = {
    month,
    onMonth: setMonth,
    year,
    onYear: pickYear,
    previousMonth: data.previousMonth,
    series: data.series,
    spent: data.spent,
    delta: data.delta,
    perDay: data.perDay,
    operations: data.operations,
    baseCurrency,
    categories,
    tags,
    members,
  };

  return wide ? (
    <StatsDesktop {...shared} categoryTags={categoryTags} />
  ) : (
    <StatsMobile {...shared} onCategory={(categoryId) => void navigate(`/stats/${categoryId}`)} />
  );
};
