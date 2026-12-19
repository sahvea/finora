import { CURRENCIES, CURRENCY_CODES, type CurrencyCode } from '@/shared/currencies';
import { ChevronDownIcon } from '@/shared/icons';
import { menuItemClass, menuPanelClass, useMenu } from '@/shared/ui/menu';

type Props = {
  value: CurrencyCode;
  onPick: (code: CurrencyCode) => void;
  size?: string;
  align?: 'left' | 'right';
};

export const CurrencyPicker = ({ value, onPick, size = 'text-22', align = 'left' }: Props) => {
  const { open, setOpen, holder } = useMenu();

  return (
    <div ref={holder} className="relative inline-flex">
      <button
        type="button"
        onClick={() => setOpen((state) => !state)}
        aria-label={`Валюта: ${CURRENCIES[value].name}`}
        aria-expanded={open}
        className={`flex items-center gap-6 text-ink-faint ${size}`}
      >
        {CURRENCIES[value].sign}
        <ChevronDownIcon className={open ? 'rotate-180' : ''} />
      </button>

      {open ? (
        <div className={`${menuPanelClass} ${align === 'right' ? 'right-0' : 'left-0'}`}>
          {CURRENCY_CODES.map((code) => (
            <button
              key={code}
              type="button"
              onClick={() => {
                onPick(code);
                setOpen(false);
              }}
              className={menuItemClass(code === value)}
            >
              <span className="w-28 text-left text-ink-faint">{CURRENCIES[code].sign}</span>
              <span>{CURRENCIES[code].name}</span>
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
};
