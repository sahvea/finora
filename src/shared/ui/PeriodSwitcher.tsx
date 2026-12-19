import { ChevronLeftIcon, ChevronRightIcon } from '@/shared/icons';

type Props = {
  label: string;
  onBack: () => void;
  onForward: () => void;
  backLabel: string;
  forwardLabel: string;
  framed?: boolean;
  width?: string;
};

export const PeriodSwitcher = ({
  label,
  onBack,
  onForward,
  backLabel,
  forwardLabel,
  framed = false,
  width,
}: Props) => {
  const buttonClass = framed
    ? 'flex size-36 items-center justify-center rounded-sm border border-border hover:border-ink-faint'
    : 'flex size-28 items-center justify-center text-ink-faint hover:text-foreground';

  return (
    <div className={`flex items-center ${framed ? 'gap-8' : 'gap-14'}`}>
      <button type="button" onClick={onBack} aria-label={backLabel} className={buttonClass}>
        <ChevronLeftIcon />
      </button>
      <div
        className={`text-center ${width ?? (framed ? 'w-150' : 'w-124')} ${
          framed ? 'text-15 font-medium' : 'text-14'
        }`}
      >
        {label}
      </div>
      <button type="button" onClick={onForward} aria-label={forwardLabel} className={buttonClass}>
        <ChevronRightIcon />
      </button>
    </div>
  );
};
