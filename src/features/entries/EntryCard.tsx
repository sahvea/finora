import { useState } from 'react';

import { useBudgetContext } from '@/features/budget/useBudgetContext';
import { EntryEditor } from '@/features/entries/EntryEditor';
import { removeEntry } from '@/features/entries/entriesApi';
import { CATEGORIES, INCOME_SOURCES } from '@/shared/categories';
import type { CurrencyCode } from '@/shared/currencies';
import { dayTitle } from '@/shared/date';
import { SpinnerIcon } from '@/shared/icons';
import { currencySign, formatAmountOnly, formatMinor } from '@/shared/money';
import type { EntryWithId } from '@/shared/types';
import { ConfirmDialog } from '@/shared/ui/ConfirmDialog';
import { Sheet } from '@/shared/ui/Sheet';

type Props = {
  entry: EntryWithId;
  baseCurrency: CurrencyCode;
  tagTitle?: string;
  onClose: () => void;
};

const Line = ({ title, value }: { title: string; value: string }) => (
  <div className="flex items-baseline justify-between gap-12 border-t border-border-soft py-12 text-15">
    <span className="text-ink-subtle">{title}</span>
    <span className="truncate text-right font-medium">{value}</span>
  </div>
);

export const EntryCard = ({ entry, baseCurrency, tagTitle, onClose }: Props) => {
  const { budgetId } = useBudgetContext();
  const [asking, setAsking] = useState(false);
  const [removing, setRemoving] = useState(false);
  const [editing, setEditing] = useState(false);

  const income = entry.type === 'income';

  const drop = async () => {
    if (!budgetId) {
      return;
    }

    setRemoving(true);

    try {
      await removeEntry(budgetId, entry);
      onClose();
    } finally {
      setRemoving(false);
    }
  };

  return (
    <>
      <Sheet
        title={
          editing
            ? income
              ? 'Пополнение · изменение'
              : 'Трата · изменение'
            : income
              ? 'Пополнение'
              : 'Трата'
        }
        onClose={onClose}
      >
        {editing ? (
          <EntryEditor
            entry={entry}
            baseCurrency={baseCurrency}
            onDone={onClose}
            onCancel={() => setEditing(false)}
          />
        ) : (
          <>
            <div className={`flex items-baseline gap-8 pb-18 ${income ? 'text-positive' : ''}`}>
              <span className="tabular text-40 leading-40 font-semibold tracking-tight">
                {income ? '+' : '−'}
                {formatAmountOnly(entry.baseAmountMinor, baseCurrency)}
              </span>
              <span className="text-18 font-medium">{currencySign(baseCurrency)}</span>
            </div>

            {entry.currency === baseCurrency ? null : (
              <>
                <Line
                  title="Валюта"
                  value={`${entry.currency} · ${formatMinor(entry.amountMinor, entry.currency)}`}
                />
                <Line title="Курс" value={entry.rate.toFixed(4).replace('.', ',')} />
              </>
            )}

            <Line
              title={income ? 'Источник' : 'Категория'}
              value={
                income
                  ? entry.sourceId
                    ? INCOME_SOURCES[entry.sourceId].title
                    : '—'
                  : entry.categoryId
                    ? CATEGORIES[entry.categoryId].title
                    : '—'
              }
            />

            {income ? null : <Line title="Тег" value={tagTitle ?? 'без тега'} />}

            <Line title="Дата" value={dayTitle(entry.date)} />
            <Line title="Кто записал" value={entry.authorName} />

            {entry.comment === '' ? null : <Line title="Комментарий" value={entry.comment} />}

            <div className="mt-20 flex gap-8 pb-18">
              <button
                type="button"
                onClick={() => setEditing(true)}
                className="h-48 flex-1 rounded-md bg-foreground text-15 font-medium text-background"
              >
                Изменить
              </button>
              <button
                type="button"
                onClick={() => setAsking(true)}
                disabled={removing}
                className="flex h-48 flex-1 items-center justify-center rounded-md border border-border text-15 text-negative hover:border-negative"
              >
                {removing ? <SpinnerIcon /> : 'Удалить'}
              </button>
            </div>
          </>
        )}
      </Sheet>

      {asking ? (
        <ConfirmDialog
          title={income ? 'Удалить пополнение?' : 'Удалить трату?'}
          note="Запись исчезнет у всех участников и перестанет учитываться в остатке и статистике. Отменить это нельзя."
          confirmLabel="Удалить"
          onConfirm={() => {
            setAsking(false);
            void drop();
          }}
          onCancel={() => setAsking(false)}
        />
      ) : null}
    </>
  );
};
