import { useState } from 'react';
import { Link, useParams } from 'react-router';

import { useBudgetContext } from '@/features/budget/useBudgetContext';
import { MonthBars } from '@/features/stats/MonthBars';
import { ShareRows } from '@/features/stats/ShareRows';
import { memberShares, monthSeries, sumOf, tagShares } from '@/features/stats/stats';
import { useStatsData } from '@/features/stats/useStatsData';
import { CATEGORIES, isCategoryId } from '@/shared/categories';
import { currentMonth, monthDative, monthOf, monthTitle, yearOf } from '@/shared/date';
import { ChevronLeftIcon } from '@/shared/icons';
import { currencySign, formatAmountOnly, formatSignedMinor } from '@/shared/money';
import { YearSwitcher } from '@/features/stats/YearSwitcher';

export const CategoryStatsPage = () => {
  const { categoryId } = useParams();
  const { budgetId, budget } = useBudgetContext();
  const [month, setMonth] = useState(currentMonth());

  const year = yearOf(month);
  const data = useStatsData(budgetId, year, month, {
    categories: budget?.excludedCategories ?? [],
    tags: budget?.excludedTags ?? [],
  });
  const baseCurrency = budget?.baseCurrency ?? 'EUR';

  if (!isCategoryId(categoryId)) {
    return (
      <div className="flex flex-1 flex-col gap-10 px-20 pt-safe">
        <div className="text-17 font-semibold">Такой категории нет</div>
        <Link to="/stats" className="text-13 text-ink-subtle">
          К статистике
        </Link>
      </div>
    );
  }

  const category = CATEGORIES[categoryId];
  const inCategory = data.entries.filter(
    (entry) => entry.type === 'expense' && entry.categoryId === categoryId,
  );
  const monthRows = data.monthExpenses.filter((entry) => entry.categoryId === categoryId);
  const series = monthSeries(inCategory, data.months);
  const previousRows = inCategory.filter((entry) => monthOf(entry.date) === data.previousMonth);
  const spent = sumOf(monthRows);
  const delta = data.delta === null ? null : spent - sumOf(previousRows);
  const share = data.spent > 0 ? Math.round((spent / data.spent) * 100) : 0;

  return (
    <div className="mx-auto min-h-0 w-full max-w-640 flex-1 overflow-y-auto pb-24">
      <div className="px-20 pt-safe">
        <div className="flex h-36 items-center justify-between">
          <div className="flex items-center gap-8">
            <Link
              to="/stats"
              aria-label="Назад к статистике"
              className="-ml-8 flex size-36 items-center justify-center"
            >
              <ChevronLeftIcon />
            </Link>
            <div className="text-20 font-semibold tracking-tight">{category.title}</div>
          </div>
          <YearSwitcher year={year} onChange={(next) => setMonth(`${next}-${month.slice(5, 7)}`)} />
        </div>
      </div>

      <div className="px-20 pt-20">
        <div className="text-13 text-ink-subtle">Потрачено в категории</div>
        <div className="mt-6 flex items-baseline gap-8">
          <span className="tabular text-40 leading-40 font-semibold tracking-tight">
            {formatAmountOnly(spent, baseCurrency)}
          </span>
          <span className="text-18 font-medium text-ink-faint">{currencySign(baseCurrency)}</span>
        </div>
        <div className="mt-8 text-13 leading-20 text-ink-subtle">
          {share}% всех трат за {monthTitle(month).toLowerCase()}
          {delta !== null ? (
            <>
              {' · к '}
              {monthDative(data.previousMonth)}{' '}
              <span className={`font-medium ${delta > 0 ? 'text-negative' : 'text-positive'}`}>
                {formatSignedMinor(delta, baseCurrency)}
              </span>
            </>
          ) : null}
        </div>
      </div>

      <div className="px-20 pt-22">
        <MonthBars
          series={series}
          picked={month}
          onPick={setMonth}
          height={84}
          baseCurrency={baseCurrency}
          dense
        />
      </div>

      <div className="flex flex-col gap-14 px-20 pt-24">
        <div className="text-15 font-medium">По тегам</div>
        {monthRows.length === 0 ? (
          <div className="text-13 text-ink-faint">В этом месяце трат по категории нет</div>
        ) : (
          <ShareRows rows={tagShares(monthRows, data.tagTitles)} baseCurrency={baseCurrency} />
        )}
      </div>

      {monthRows.length === 0 ? null : (
        <div className="flex flex-col gap-14 px-20 pt-26">
          <div className="text-15 font-medium">По участникам</div>
          <ShareRows rows={memberShares(monthRows, data.memberNames)} baseCurrency={baseCurrency} />
        </div>
      )}
    </div>
  );
};
