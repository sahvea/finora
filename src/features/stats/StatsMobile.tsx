import { useState } from 'react';

import { MonthBars } from '@/features/stats/MonthBars';
import { ShareRows } from '@/features/stats/ShareRows';
import type { Share } from '@/features/stats/stats';
import { YearSwitcher } from '@/features/stats/YearSwitcher';
import type { CurrencyCode } from '@/shared/currencies';
import { monthDative, monthTitle } from '@/shared/date';
import { ChevronRightIcon } from '@/shared/icons';
import { currencySign, formatAmountOnly, formatMinor, formatSignedMinor } from '@/shared/money';

type View = 'categories' | 'tags' | 'people';

type Props = {
  month: string;
  onMonth: (month: string) => void;
  year: number;
  onYear: (year: number) => void;
  previousMonth: string;
  series: { month: string; sum: number }[];
  spent: number;
  delta: number | null;
  perDay: number;
  operations: number;
  baseCurrency: CurrencyCode;
  categories: Share[];
  tags: (Share & { category: string })[];
  members: Share[];
  onCategory: (categoryId: string) => void;
};

const VIEWS: { id: View; title: string }[] = [
  { id: 'categories', title: 'Категории' },
  { id: 'tags', title: 'Теги' },
  { id: 'people', title: 'Участники' },
];

export const StatsMobile = ({
  month,
  onMonth,
  year,
  onYear,
  previousMonth,
  series,
  spent,
  delta,
  perDay,
  operations,
  baseCurrency,
  categories,
  tags,
  members,
  onCategory,
}: Props) => {
  const [view, setView] = useState<View>('categories');

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="shrink-0 px-20 pt-safe">
        <div className="flex h-36 items-center justify-between">
          <div className="text-20 font-semibold tracking-tight">Статистика</div>
          <YearSwitcher year={year} onChange={onYear} />
        </div>
      </div>

      <div className="flex shrink-0 items-stretch justify-between gap-20 px-20 pt-20">
        <div>
          <div className="text-13 text-ink-subtle">
            Потрачено, {monthTitle(month).toLowerCase()}
          </div>
          <div className="mt-6 flex items-baseline gap-8">
            <span className="tabular text-40 leading-40 font-semibold tracking-tight">
              {formatAmountOnly(spent, baseCurrency)}
            </span>
            <span className="text-18 font-medium text-ink-faint">{currencySign(baseCurrency)}</span>
          </div>
          <div className="mt-8 text-13 leading-20 text-ink-subtle">
            {delta === null ? (
              '\u00A0'
            ) : (
              <>
                К {monthDative(previousMonth)}{' '}
                <span className={`font-medium ${delta > 0 ? 'text-negative' : 'text-positive'}`}>
                  {formatSignedMinor(delta, baseCurrency)}
                </span>
              </>
            )}
          </div>
        </div>

        <div className="flex shrink-0 flex-col justify-between gap-14 text-right">
          <div>
            <div className="text-12 leading-16 text-ink-subtle">В среднем за день</div>
            <div className="tabular mt-2 text-16 leading-20 font-semibold">
              {formatMinor(perDay, baseCurrency)}
            </div>
          </div>
          <div>
            <div className="text-12 leading-16 text-ink-subtle">Операций</div>
            <div className="tabular mt-2 text-16 leading-20 font-semibold">{operations}</div>
          </div>
        </div>
      </div>

      <div className="shrink-0 px-20 pt-22">
        <MonthBars
          series={series}
          picked={month}
          onPick={onMonth}
          height={84}
          baseCurrency={baseCurrency}
          dense
        />
      </div>

      <div className="flex shrink-0 gap-8 px-20 pt-22">
        {VIEWS.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setView(item.id)}
            className={`h-36 flex-1 rounded-xl border text-14 ${
              item.id === view ? 'border-foreground bg-foreground text-background' : 'border-border'
            }`}
          >
            {item.title}
          </button>
        ))}
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto px-20 pt-18 pb-16">
        {view === 'tags' ? (
          tags.length === 0 ? (
            <div className="text-13 text-ink-faint">За этот месяц тегов нет</div>
          ) : (
            <div className="flex flex-col">
              {tags.map((tag) => (
                <div
                  key={tag.key}
                  className="flex items-baseline justify-between gap-12 border-t border-border-soft py-11 text-14"
                >
                  <span className="truncate">
                    {tag.title}
                    {tag.category ? (
                      <span className="text-12 text-ink-subtle"> · {tag.category}</span>
                    ) : null}
                  </span>
                  <span className="tabular shrink-0 font-medium">
                    {formatMinor(tag.sum, baseCurrency)}
                  </span>
                </div>
              ))}
            </div>
          )
        ) : view === 'people' ? (
          members.length === 0 ? (
            <div className="text-13 text-ink-faint">За этот месяц трат нет</div>
          ) : (
            <ShareRows rows={members} baseCurrency={baseCurrency} />
          )
        ) : categories.length === 0 ? (
          <div className="text-13 text-ink-faint">За этот месяц трат нет</div>
        ) : (
          <ShareRows
            rows={categories}
            baseCurrency={baseCurrency}
            onPick={onCategory}
            trailing={() => <ChevronRightIcon className="text-ink-faint" />}
          />
        )}
      </div>
    </div>
  );
};
