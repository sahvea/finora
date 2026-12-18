import { useEffect, useRef, useState } from 'react';

import { CURRENCIES, CURRENCY_CODES, type CurrencyCode } from '@/shared/currencies';
import { ChevronDownIcon } from '@/shared/icons';

type Props = {
  value: CurrencyCode;
  onPick: (code: CurrencyCode) => void;
  size?: string;
  align?: 'left' | 'right';
};

export const CurrencyPicker = ({ value, onPick, size = 'text-22', align = 'left' }: Props) => {
  const [open, setOpen] = useState(false);
  const holder = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) {
      return;
    }

    const close = (event: MouseEvent) => {
      if (!holder.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    };

    document.addEventListener('mousedown', close);

    return () => document.removeEventListener('mousedown', close);
  }, [open]);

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
        <div
          className={`absolute top-full z-20 mt-8 flex min-w-196 flex-col rounded-lg border border-border bg-background py-4 ${
            align === 'right' ? 'right-0' : 'left-0'
          }`}
        >
          {CURRENCY_CODES.map((code) => (
            <button
              key={code}
              type="button"
              onClick={() => {
                onPick(code);
                setOpen(false);
              }}
              className={`flex h-38 items-center gap-10 px-14 text-14 ${
                code === value ? 'font-medium' : ''
              }`}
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
