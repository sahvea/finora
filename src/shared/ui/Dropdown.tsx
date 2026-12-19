import type { ReactNode } from 'react';

import { ChevronDownIcon } from '@/shared/icons';
import { menuItemClass, menuPanelClass, useMenu } from '@/shared/ui/menu';

export type DropdownOption = {
  value: string;
  title: string;
  hint?: string;
};

type Props = {
  label: string;
  value: string;
  options: DropdownOption[];
  onPick: (value: string) => void;
  size?: 'chip' | 'field' | 'inline';
  allLabel?: string;
  clearable?: boolean;
  align?: 'left' | 'right';
  id?: string;
};

const triggerClass = (size: 'chip' | 'field' | 'inline', active: boolean) => {
  if (size === 'chip') {
    return `flex h-36 max-w-200 items-center gap-7 rounded-xl border px-12 text-14 ${
      active
        ? 'border-foreground bg-foreground text-background'
        : 'border-border hover:border-ink-faint'
    }`;
  }

  if (size === 'field') {
    return `flex h-44 w-180 items-center justify-between gap-10 rounded-md border px-14 text-15 ${
      active ? 'border-foreground' : 'border-border hover:border-ink-faint'
    }`;
  }

  return 'flex w-full items-center justify-between gap-8 text-16 leading-24 font-medium';
};

export const Dropdown = ({
  label,
  value,
  options,
  onPick,
  size = 'chip',
  allLabel,
  clearable = true,
  align = 'left',
  id,
}: Props) => {
  const { open, setOpen, holder } = useMenu();

  const picked = options.find((option) => option.value === value);
  const active = value !== '';
  const resetTitle = allLabel ?? `${label}: все`;

  const pick = (next: string) => {
    onPick(next);
    setOpen(false);
  };

  const items: ReactNode = (
    <>
      {clearable ? (
        <button type="button" onClick={() => pick('')} className={menuItemClass(!active)}>
          <span className={active ? 'text-ink-subtle' : ''}>{resetTitle}</span>
        </button>
      ) : null}
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          onClick={() => pick(option.value)}
          className={menuItemClass(option.value === value)}
        >
          <span className="truncate">{option.title}</span>
          {option.hint ? <span className="text-ink-subtle">{option.hint}</span> : null}
        </button>
      ))}
    </>
  );

  return (
    <div ref={holder} className={size === 'inline' ? 'relative' : 'relative shrink-0'}>
      <button
        type="button"
        id={id}
        onClick={() => setOpen((state) => !state)}
        aria-expanded={open}
        className={triggerClass(size, active && clearable)}
      >
        <span className="truncate">{picked?.title ?? (active ? resetTitle : label)}</span>
        <ChevronDownIcon
          className={`shrink-0 ${
            active && clearable && size === 'chip' ? 'text-background' : 'text-ink-faint'
          }`}
        />
      </button>

      {open ? (
        <div className={`${menuPanelClass} ${align === 'right' ? 'right-0' : 'left-0'}`}>
          {items}
        </div>
      ) : null}
    </div>
  );
};
