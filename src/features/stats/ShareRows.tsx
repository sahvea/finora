import type { Share } from '@/features/stats/stats';
import type { CurrencyCode } from '@/shared/currencies';
import { formatMinor } from '@/shared/money';

type Props = {
  rows: Share[];
  baseCurrency: CurrencyCode;
  onPick?: (key: string) => void;
  trailing?: (row: Share) => React.ReactNode;
  thin?: boolean;
};

export const ShareRows = ({ rows, baseCurrency, onPick, trailing, thin = false }: Props) => (
  <div className="flex flex-col gap-14">
    {rows.map((row) => {
      const body = (
        <>
          <div className="flex items-baseline justify-between gap-12 text-14">
            <span className="flex items-center gap-7 truncate">
              {row.title}
              {trailing?.(row)}
            </span>
            <span className="flex shrink-0 items-baseline gap-10">
              <span className="tabular text-13 text-ink-subtle">{row.share}%</span>
              <span className="tabular font-medium">{formatMinor(row.sum, baseCurrency)}</span>
            </span>
          </div>
          <div
            className={`mt-6 overflow-hidden rounded-sm bg-surface-sunken ${thin ? 'h-2' : 'h-3'}`}
          >
            <div
              className={`${thin ? 'h-2 bg-ink-subtle' : 'h-3 bg-foreground'}`}
              style={{ width: `${row.share}%` }}
            />
          </div>
        </>
      );

      return onPick ? (
        <button key={row.key} type="button" onClick={() => onPick(row.key)} className="text-left">
          {body}
        </button>
      ) : (
        <div key={row.key}>{body}</div>
      );
    })}
  </div>
);
