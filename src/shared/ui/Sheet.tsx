import { useEffect, type ReactNode } from 'react';

import { CloseIcon } from '@/shared/icons';

type Props = {
  title: string;
  onClose: () => void;
  children: ReactNode;
};

export const Sheet = ({ title, onClose, children }: Props) => {
  useEffect(() => {
    const escape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    document.addEventListener('keydown', escape);

    return () => document.removeEventListener('keydown', escape);
  }, [onClose]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      className="fixed inset-0 z-40 flex items-end justify-center bg-foreground/20 md:items-center md:p-20"
    >
      <button
        type="button"
        aria-label="Закрыть"
        onClick={onClose}
        className="absolute inset-0 cursor-default"
      />

      <div className="relative flex max-h-full w-full max-w-440 flex-col rounded-t-2xl border border-border bg-background md:rounded-xl">
        <div className="flex items-center justify-between gap-16 px-20 pt-18 pb-10">
          <div className="text-13 text-ink-subtle">{title}</div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Закрыть"
            className="-mr-6 flex size-32 shrink-0 items-center justify-center rounded-sm text-ink-subtle hover:text-foreground"
          >
            <CloseIcon />
          </button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto px-20 pb-safe">{children}</div>
      </div>
    </div>
  );
};
