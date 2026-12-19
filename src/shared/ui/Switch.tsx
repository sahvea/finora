type Props = {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
  small?: boolean;
};

export const Switch = ({ checked, onChange, label, small = false }: Props) => (
  <button
    type="button"
    role="switch"
    aria-checked={checked}
    aria-label={label}
    onClick={() => onChange(!checked)}
    className={`flex shrink-0 items-center rounded-2xl ${small ? 'h-22 w-38' : 'h-26 w-44'} ${
      checked ? 'justify-end bg-foreground' : 'justify-start bg-surface-sunken'
    }`}
  >
    <span
      className={`mx-3 rounded-2xl bg-background ${small ? 'size-16' : 'size-20'} ${
        checked ? '' : 'border border-border'
      }`}
    />
  </button>
);
