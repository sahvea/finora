import { useState } from 'react';

import { useBudgetContext } from '@/features/budget/useBudgetContext';
import { useOrderedCategories } from '@/features/budget/useOrderedCategories';
import { updateEntry } from '@/features/entries/entriesApi';
import { useTags } from '@/features/tags/useTags';
import {
  INCOME_SOURCES,
  INCOME_SOURCE_IDS,
  type CategoryId,
  type IncomeSourceId,
} from '@/shared/categories';
import type { CurrencyCode } from '@/shared/currencies';
import { dayTitle, today } from '@/shared/date';
import { SpinnerIcon } from '@/shared/icons';
import { formatAmountOnly, parseAmount } from '@/shared/money';
import type { EntryType, EntryWithId } from '@/shared/types';
import { CurrencyPicker } from '@/shared/ui/CurrencyPicker';

type Props = {
  entry: EntryWithId;
  baseCurrency: CurrencyCode;
  onDone: () => void;
  onCancel: () => void;
};

const chipClass = (active: boolean) =>
  `h-36 rounded-xl border px-14 text-14 ${
    active ? 'border-foreground bg-foreground text-background' : 'border-border text-foreground'
  }`;

export const EntryEditor = ({ entry, baseCurrency, onDone, onCancel }: Props) => {
  const { budgetId } = useBudgetContext();
  const categories = useOrderedCategories();
  const tags = useTags(budgetId);

  const [type, setType] = useState<EntryType>(entry.type);
  const [amount, setAmount] = useState(formatAmountOnly(entry.amountMinor, entry.currency));
  const [currency, setCurrency] = useState<CurrencyCode>(entry.currency);
  const [categoryId, setCategoryId] = useState<CategoryId>(entry.categoryId ?? 'food');
  const [sourceId, setSourceId] = useState<IncomeSourceId>(entry.sourceId ?? 'salary');
  const [tagId, setTagId] = useState<string | null>(entry.tagId);
  const [date, setDate] = useState(entry.date);
  const [comment, setComment] = useState(entry.comment);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const income = type === 'income';
  const amountMinor = parseAmount(amount, currency);
  const ready = amountMinor !== null && amountMinor > 0 && !saving;
  const categoryTags = tags.filter((tag) => tag.categoryId === categoryId);

  const save = async () => {
    if (amountMinor === null || amountMinor <= 0 || !budgetId) {
      return;
    }

    setSaving(true);
    setError(null);

    try {
      await updateEntry(
        budgetId,
        entry,
        {
          type,
          amountMinor,
          currency,
          date,
          categoryId: income ? null : categoryId,
          sourceId: income ? sourceId : null,
          tagId: income || tagId === null ? null : tagId,
          comment,
        },
        baseCurrency,
      );
      onDone();
    } catch (reason: unknown) {
      setError(reason instanceof Error ? reason.message : 'Не удалось сохранить');
      setSaving(false);
    }
  };

  return (
    <div className="flex flex-col gap-14 pb-18">
      <div className="flex gap-6">
        <button
          type="button"
          onClick={() => setType('expense')}
          className={`flex h-30 items-center rounded-2xl border px-12 text-13 ${
            income ? 'border-border' : 'border-foreground bg-foreground font-medium text-background'
          }`}
        >
          Трата
        </button>
        <button
          type="button"
          onClick={() => setType('income')}
          className={`flex h-30 items-center rounded-2xl border px-12 text-13 ${
            income ? 'border-foreground bg-foreground font-medium text-background' : 'border-border'
          }`}
        >
          Пополнение
        </button>
      </div>

      <div className="flex items-baseline gap-8">
        <input
          value={amount}
          onChange={(event) => setAmount(event.target.value)}
          inputMode="decimal"
          placeholder="0,00"
          aria-label="Сумма"
          className="tabular min-w-0 flex-1 text-38 leading-38 font-semibold tracking-tight outline-none"
        />
        <CurrencyPicker value={currency} onPick={setCurrency} size="text-22" align="right" />
      </div>

      <div className="flex flex-wrap gap-8">
        {income
          ? INCOME_SOURCE_IDS.map((id) => (
              <button
                key={id}
                type="button"
                onClick={() => setSourceId(id)}
                className={chipClass(id === sourceId)}
              >
                {INCOME_SOURCES[id].title}
              </button>
            ))
          : categories.map((category) => (
              <button
                key={category.id}
                type="button"
                onClick={() => {
                  setCategoryId(category.id);
                  setTagId(null);
                }}
                className={chipClass(category.id === categoryId)}
              >
                {category.title}
              </button>
            ))}
      </div>

      {income || categoryTags.length === 0 ? null : (
        <div className="flex flex-wrap gap-8">
          {categoryTags.map((tag) => (
            <button
              key={tag.id}
              type="button"
              onClick={() => setTagId(tag.id === tagId ? null : tag.id)}
              className={`h-36 rounded-md px-12 text-14 ${
                tag.id === tagId
                  ? 'bg-foreground text-background'
                  : 'bg-surface-soft text-ink-subtle'
              }`}
            >
              {tag.title}
            </button>
          ))}
        </div>
      )}

      <div className="border-y border-border">
        <div className="relative flex h-48 items-center justify-between">
          <span className="text-15 text-ink-subtle">Дата</span>
          <span className="text-15 font-medium">{dayTitle(date)}</span>
          <input
            type="date"
            value={date}
            onChange={(event) => setDate(event.target.value || today())}
            onClick={(event) => event.currentTarget.showPicker?.()}
            aria-label="Дата операции"
            className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
          />
        </div>

        <div className="flex h-48 items-center justify-between gap-12 border-t border-border-soft">
          <span className="shrink-0 text-15 text-ink-subtle">Комментарий</span>
          <input
            value={comment}
            onChange={(event) => setComment(event.target.value)}
            placeholder="Необязательно"
            aria-label="Комментарий"
            className="min-w-0 flex-1 text-right text-16 outline-none"
          />
        </div>
      </div>

      {error === null ? null : <div className="text-13 text-negative">{error}</div>}

      <div className="flex gap-8">
        <button
          type="button"
          disabled={!ready}
          onClick={() => void save()}
          className={`flex h-48 flex-1 items-center justify-center rounded-md text-15 font-medium ${
            ready ? 'bg-foreground text-background' : 'bg-surface-sunken text-ink-faint'
          }`}
        >
          {saving ? <SpinnerIcon /> : 'Сохранить'}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="h-48 flex-1 rounded-md border border-border text-15 hover:border-ink-faint"
        >
          Отмена
        </button>
      </div>
    </div>
  );
};
