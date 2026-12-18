import type { CurrencyCode } from '@/shared/currencies';
import { dayTitle } from '@/shared/date';
import { entryMeta, entryTitle } from '@/shared/entryLabels';
import { formatMinor, formatSignedMinor } from '@/shared/money';
import type { EntryWithId } from '@/shared/types';

type Props = {
  day: string;
  entries: EntryWithId[];
  baseCurrency: CurrencyCode;
  tagTitles: Record<string, string>;
};

export const TodayList = ({ day, entries, baseCurrency, tagTitles }: Props) => {
  const total = entries.reduce(
    (sum, entry) =>
      sum + (entry.type === 'income' ? entry.baseAmountMinor : -entry.baseAmountMinor),
    0,
  );

  return (
    <div className="flex flex-col gap-10">
      <div className="flex items-baseline justify-between">
        <div className="text-13 text-ink-subtle">{dayTitle(day)}</div>
        <div className={`tabular text-13 ${total > 0 ? 'text-positive' : ''}`}>
          {entries.length === 0 ? '—' : formatSignedMinor(total, baseCurrency)}
        </div>
      </div>

      {entries.length === 0 ? (
        <div className="text-13 text-ink-faint">Сегодня записей нет</div>
      ) : (
        <div className="flex flex-col">
          {entries.map((entry) => (
            <div key={entry.id} className="flex items-baseline justify-between gap-12 py-8">
              <div className="flex min-w-0 flex-col gap-2">
                <span className="truncate text-15">{entryTitle(entry)}</span>
                <span className="truncate text-12 text-ink-subtle">
                  {entryMeta(entry, entry.tagId ? tagTitles[entry.tagId] : undefined)}
                  {entry.currency === baseCurrency
                    ? null
                    : ` · ${formatMinor(entry.amountMinor, entry.currency)}`}
                </span>
              </div>
              <span className={`tabular text-15 ${entry.type === 'income' ? 'text-positive' : ''}`}>
                {entry.type === 'income' ? '+' : '−'}
                {formatMinor(entry.baseAmountMinor, baseCurrency)}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
