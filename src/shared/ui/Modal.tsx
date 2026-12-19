import { useEffect, type ReactNode } from 'react';

import { CloseIcon } from '@/shared/icons';

type Props = {
  title: string;
  note?: string;
  onClose: () => void;
  children: ReactNode;
};

export const Modal = ({ title, note, onClose, children }: Props) => {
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
      className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/20 p-20"
    >
      <button
        type="button"
        aria-label="Закрыть"
        onClick={onClose}
        className="absolute inset-0 cursor-default"
      />

      <div className="relative flex max-h-full w-full max-w-640 flex-col rounded-xl border border-border bg-background">
        <div className="flex items-start justify-between gap-16 px-24 pt-20 pb-14">
          <div>
            <div className="text-17 font-semibold tracking-tight">{title}</div>
            {note ? <div className="mt-6 text-13 leading-19 text-ink-subtle">{note}</div> : null}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Закрыть"
            className="-mr-6 flex size-32 shrink-0 items-center justify-center rounded-sm text-ink-subtle hover:text-foreground"
          >
            <CloseIcon />
          </button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto px-24 pb-20">{children}</div>
      </div>
    </div>
  );
};
