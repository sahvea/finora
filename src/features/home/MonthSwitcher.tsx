import { monthTitle, shiftMonth } from '@/shared/date';
import { ChevronLeftIcon, ChevronRightIcon } from '@/shared/icons';

type Props = {
  month: string;
  onChange: (month: string) => void;
  framed?: boolean;
};

export const MonthSwitcher = ({ month, onChange, framed = false }: Props) => {
  const buttonClass = framed
    ? 'flex size-36 items-center justify-center rounded-sm border border-border'
    : 'flex size-28 items-center justify-center text-ink-faint';

  return (
    <div className={`flex items-center ${framed ? 'gap-8' : 'gap-14'}`}>
      <button
        type="button"
        onClick={() => onChange(shiftMonth(month, -1))}
        aria-label="Предыдущий месяц"
        className={buttonClass}
      >
        <ChevronLeftIcon />
      </button>
      <div
        className={framed ? 'w-150 text-center text-15 font-medium' : 'w-96 text-center text-14'}
      >
        {monthTitle(month)} {framed ? month.slice(0, 4) : null}
      </div>
      <button
        type="button"
        onClick={() => onChange(shiftMonth(month, 1))}
        aria-label="Следующий месяц"
        className={buttonClass}
      >
        <ChevronRightIcon />
      </button>
    </div>
  );
};
