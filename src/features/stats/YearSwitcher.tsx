import { PeriodSwitcher } from '@/shared/ui/PeriodSwitcher';

type Props = {
  year: number;
  onChange: (year: number) => void;
  framed?: boolean;
};

export const YearSwitcher = ({ year, onChange, framed = false }: Props) => (
  <PeriodSwitcher
    label={String(year)}
    onBack={() => onChange(year - 1)}
    onForward={() => onChange(year + 1)}
    backLabel="Предыдущий год"
    forwardLabel="Следующий год"
    framed={framed}
    width={framed ? 'w-90' : 'w-64'}
  />
);
