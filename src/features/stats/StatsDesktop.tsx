import { useState } from 'react';

import { MonthBars } from '@/features/stats/MonthBars';
import { ShareRows } from '@/features/stats/ShareRows';
import type { Share } from '@/features/stats/stats';
import { YearSwitcher } from '@/features/stats/YearSwitcher';
import type { CurrencyCode } from '@/shared/currencies';
import { monthDative, monthTitle } from '@/shared/date';
import { ChevronDownIcon } from '@/shared/icons';
import { formatMinor, formatSignedMinor } from '@/shared/money';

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
  categoryTags: Record<string, Share[]>;
  tags: (Share & { category: string })[];
  members: Share[];
};

export const StatsDesktop = ({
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
  categoryTags,
  tags,
  members,
}: Props) => {
  const [opened, setOpened] = useState<string[]>([]);

  const toggle = (categoryId: string) =>
    setOpened((state) =>
      state.includes(categoryId) ? state.filter((id) => id !== categoryId) : [...state, categoryId],
    );

  const stats = [
    {
      label: `Потрачено, ${monthTitle(month).toLowerCase()}`,
      value: formatMinor(spent, baseCurrency),
      tone: '',
    },
    {
      label: `К ${monthDative(previousMonth)}`,
      value: delta === null ? '—' : formatSignedMinor(delta, baseCurrency),
      tone: delta === null ? '' : delta > 0 ? 'text-negative' : 'text-positive',
    },
    { label: 'В среднем за день', value: formatMinor(perDay, baseCurrency), tone: '' },
    { label: 'Операций', value: String(operations), tone: '' },
  ];

  return (
    <div className="mx-auto w-full max-w-1400 px-40 pt-28 pb-40">
      <div className="flex h-36 items-center justify-between gap-20">
        <div className="text-28 leading-36 font-semibold tracking-tight">Статистика</div>
        <YearSwitcher year={year} onChange={onYear} framed />
      </div>

      <div className="mt-26 flex flex-wrap gap-40">
        {stats.map((stat) => (
          <div key={stat.label} className="min-w-140 flex-1 basis-150">
            <div className="text-13 text-ink-subtle">{stat.label}</div>
            <div className={`tabular mt-6 text-24 font-semibold tracking-tight ${stat.tone}`}>
              {stat.value}
            </div>
          </div>
        ))}
      </div>

      <div className="mt-38 text-15 font-medium">Траты по месяцам</div>
      <div className="mt-18">
        <MonthBars
          series={series}
          picked={month}
          onPick={onMonth}
          height={180}
          baseCurrency={baseCurrency}
          ruled
        />
      </div>

      <div className="mt-44 flex flex-wrap gap-48">
        <div className="min-w-0 flex-999 basis-420">
          <div className="text-15 font-medium">По категориям</div>

          <div className="mt-20 flex flex-col gap-16">
            {categories.length === 0 ? (
              <div className="text-14 text-ink-subtle">За этот месяц трат нет</div>
            ) : (
              categories.map((category) => (
                <div key={category.key}>
                  <ShareRows
                    rows={[category]}
                    baseCurrency={baseCurrency}
                    onPick={() => toggle(category.key)}
                    trailing={() => (
                      <ChevronDownIcon
                        className={`text-ink-faint ${
                          opened.includes(category.key) ? 'rotate-180' : ''
                        }`}
                      />
                    )}
                  />

                  {opened.includes(category.key) ? (
                    <div className="mt-14 mb-4 ml-16 border-l border-border pl-16">
                      {(categoryTags[category.key] ?? []).length === 0 ? (
                        <div className="text-13 text-ink-subtle">Теги не проставлены</div>
                      ) : (
                        <ShareRows
                          rows={categoryTags[category.key] ?? []}
                          baseCurrency={baseCurrency}
                          thin
                        />
                      )}
                    </div>
                  ) : null}
                </div>
              ))
            )}
          </div>
        </div>

        <div className="flex min-w-240 flex-1 basis-280 flex-col gap-36">
          <div>
            <div className="text-15 font-medium">По участникам</div>
            <div className="mt-20">
              {members.length === 0 ? (
                <div className="text-14 text-ink-subtle">За этот месяц трат нет</div>
              ) : (
                <ShareRows rows={members} baseCurrency={baseCurrency} />
              )}
            </div>
          </div>

          <div>
            <div className="text-15 font-medium">Топ тегов за месяц</div>
            <div className="mt-16 flex flex-col">
              {tags.length === 0 ? (
                <div className="text-14 text-ink-subtle">Теги не проставлены</div>
              ) : (
                tags.map((tag) => (
                  <div
                    key={tag.key}
                    className="flex items-baseline justify-between gap-12 border-t border-border-soft py-9 text-14"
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
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
