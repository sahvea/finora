import { useEffect, useRef, useState } from 'react';

export const menuPanelClass =
  'absolute top-full z-30 mt-6 flex max-h-320 min-w-200 flex-col overflow-y-auto rounded-lg border border-border bg-background py-4';

export const menuItemClass = (selected: boolean) =>
  `flex h-38 shrink-0 items-center gap-10 px-14 text-left text-14 hover:bg-surface-soft ${
    selected ? 'font-medium' : ''
  }`;

export const useMenu = () => {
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

    const escape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
      }
    };

    document.addEventListener('mousedown', close);
    document.addEventListener('keydown', escape);

    return () => {
      document.removeEventListener('mousedown', close);
      document.removeEventListener('keydown', escape);
    };
  }, [open]);

  return { open, setOpen, holder };
};
