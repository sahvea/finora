import type { CurrencyCode } from '@/shared/currencies';
import { monthYear, shortMonthTitle } from '@/shared/date';
import { formatMinor } from '@/shared/money';

type Props = {
  series: { month: string; sum: number }[];
  picked: string;
  onPick: (month: string) => void;
  height: number;
  baseCurrency: CurrencyCode;
  ruled?: boolean;
  dense?: boolean;
};

export const MonthBars = ({
  series,
  picked,
  onPick,
  height,
  baseCurrency,
  ruled = false,
  dense = false,
}: Props) => {
  const top = Math.max(...series.map((item) => item.sum), 1);

  return (
    <div>
      <div
        className={`flex items-end ${dense ? 'gap-4' : 'gap-10'} ${
          ruled ? 'border-b border-border' : ''
        }`}
        style={{ height: `${height}px` }}
      >
        {series.map((item) => (
          <button
            key={item.month}
            type="button"
            onClick={() => onPick(item.month)}
            aria-label={`${monthYear(item.month)}, ${formatMinor(item.sum, baseCurrency)}`}
            className={`min-w-0 flex-1 rounded-t-xs ${
              item.month === picked ? 'bg-foreground' : 'bg-bar hover:bg-ink-faint'
            }`}
            style={{
              height: `${Math.max(Math.round((item.sum / top) * height), item.sum > 0 ? 2 : 1)}px`,
            }}
          />
        ))}
      </div>

      <div className={`mt-10 flex ${dense ? 'gap-4' : 'gap-10'}`}>
        {series.map((item) => (
          <div
            key={item.month}
            className={`min-w-0 flex-1 text-center ${dense ? 'text-10' : 'text-11'} ${
              item.month === picked ? 'text-foreground' : 'text-ink-faint'
            }`}
          >
            {shortMonthTitle(item.month)}
          </div>
        ))}
      </div>
    </div>
  );
};
