import { monthYear, shiftMonth } from '@/shared/date';
import { PeriodSwitcher } from '@/shared/ui/PeriodSwitcher';

type Props = {
  month: string;
  onChange: (month: string) => void;
  framed?: boolean;
};

export const MonthSwitcher = ({ month, onChange, framed = false }: Props) => (
  <PeriodSwitcher
    label={monthYear(month)}
    onBack={() => onChange(shiftMonth(month, -1))}
    onForward={() => onChange(shiftMonth(month, 1))}
    backLabel="Предыдущий месяц"
    forwardLabel="Следующий месяц"
    framed={framed}
  />
);
