import { useEffect } from 'react';

type Props = {
  title: string;
  note?: string;
  confirmLabel: string;
  onConfirm: () => void;
  onCancel: () => void;
};

export const ConfirmDialog = ({ title, note, confirmLabel, onConfirm, onCancel }: Props) => {
  useEffect(() => {
    const escape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onCancel();
      }
    };

    document.addEventListener('keydown', escape);

    return () => document.removeEventListener('keydown', escape);
  }, [onCancel]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      className="fixed inset-0 z-50 flex items-end justify-center bg-foreground/20 px-20 pb-safe md:items-center md:pb-0"
    >
      <button
        type="button"
        aria-label="Закрыть"
        onClick={onCancel}
        className="absolute inset-0 cursor-default"
      />

      <div className="relative w-full max-w-360 rounded-xl border border-border bg-background p-20">
        <div className="text-16 font-medium">{title}</div>
        {note ? <div className="mt-8 text-13 leading-19 text-ink-subtle">{note}</div> : null}

        <div className="mt-20 flex gap-8">
          <button
            type="button"
            onClick={onConfirm}
            className="h-44 flex-1 rounded-md bg-foreground text-15 font-medium text-background"
          >
            {confirmLabel}
          </button>
          <button
            type="button"
            onClick={onCancel}
            className="h-44 flex-1 rounded-md border border-border text-15 hover:border-ink-faint"
          >
            Отмена
          </button>
        </div>
      </div>
    </div>
  );
};
