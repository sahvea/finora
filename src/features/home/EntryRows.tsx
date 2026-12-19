import type { CurrencyCode } from '@/shared/currencies';
import { entryMeta, entryTitle } from '@/shared/entryLabels';
import { formatMinor } from '@/shared/money';
import type { EntryWithId } from '@/shared/types';

type Props = {
  entries: EntryWithId[];
  baseCurrency: CurrencyCode;
  tagTitles: Record<string, string>;
  divided?: boolean;
  onPick?: (entry: EntryWithId) => void;
};

export const EntryRows = ({ entries, baseCurrency, tagTitles, divided = false, onPick }: Props) => (
  <div className="flex flex-col">
    {entries.map((entry) => (
      <button
        key={entry.id}
        type="button"
        onClick={() => onPick?.(entry)}
        className={`flex w-full items-baseline justify-between gap-12 text-left ${
          divided ? 'border-t border-border-soft py-9' : 'py-8'
        }`}
      >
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
      </button>
    ))}
  </div>
);
