import { Link } from 'react-router';

import { EntryRows } from '@/features/home/EntryRows';
import { useEntryCard } from '@/features/entries/useEntryCard';
import type { CurrencyCode } from '@/shared/currencies';
import { currentMonth, dayTitle, today } from '@/shared/date';
import { formatSignedMinor } from '@/shared/money';
import type { EntryWithId } from '@/shared/types';

type Props = {
  month: string;
  entries: EntryWithId[];
  baseCurrency: CurrencyCode;
  tagTitles: Record<string, string>;
};

const dayTotal = (entries: EntryWithId[]) =>
  entries.reduce(
    (sum, entry) =>
      sum + (entry.type === 'income' ? entry.baseAmountMinor : -entry.baseAmountMinor),
    0,
  );

export const MobileEntries = ({ month, entries, baseCurrency, tagTitles }: Props) => {
  const { open, card } = useEntryCard(baseCurrency, tagTitles);

  if (month === currentMonth()) {
    const todayEntries = entries.filter((entry) => entry.date === today());

    return (
      <div className="flex flex-col gap-10">
        <div className="flex items-baseline justify-between">
          <div className="text-13 text-ink-subtle">{dayTitle(today())}</div>
          <div
            className={`tabular text-13 ${dayTotal(todayEntries) > 0 ? 'text-positive' : 'text-ink-subtle'}`}
          >
            {todayEntries.length === 0
              ? '—'
              : formatSignedMinor(dayTotal(todayEntries), baseCurrency)}
          </div>
        </div>

        {todayEntries.length === 0 ? (
          <div className="text-13 text-ink-faint">Сегодня записей нет</div>
        ) : (
          <EntryRows
            entries={todayEntries}
            baseCurrency={baseCurrency}
            tagTitles={tagTitles}
            onPick={open}
          />
        )}

        {entries.length === 0 ? null : (
          <Link to="/history" className="pt-4 text-13 text-ink-subtle">
            Все траты
          </Link>
        )}

        {card}
      </div>
    );
  }

  const days = [...new Set(entries.map((entry) => entry.date))].slice(0, 2);

  return (
    <div className="flex flex-col gap-10">
      <div className="text-13 text-ink-subtle">Последние траты</div>

      {days.length === 0 ? (
        <div className="text-13 text-ink-faint">В этом месяце записей нет</div>
      ) : (
        days.map((day) => {
          const rows = entries.filter((entry) => entry.date === day);

          return (
            <div key={day} className="flex flex-col gap-2 pt-6">
              <div className="flex items-baseline justify-between">
                <div className="text-13 text-ink-subtle">{dayTitle(day)}</div>
                <div
                  className={`tabular text-13 ${dayTotal(rows) > 0 ? 'text-positive' : 'text-ink-subtle'}`}
                >
                  {formatSignedMinor(dayTotal(rows), baseCurrency)}
                </div>
              </div>
              <EntryRows
                entries={rows}
                baseCurrency={baseCurrency}
                tagTitles={tagTitles}
                onPick={open}
              />
            </div>
          );
        })
      )}

      {days.length === 0 ? null : (
        <Link to="/history" className="pt-6 text-13 text-ink-subtle">
          Все траты
        </Link>
      )}

      {card}
    </div>
  );
};
