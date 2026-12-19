import { useRef, useState, type RefObject } from 'react';

import type { User } from 'firebase/auth';

import { addEntry } from '@/features/entries/entriesApi';
import { useOrderedCategories } from '@/features/budget/useOrderedCategories';
import { createTag } from '@/features/tags/tagsApi';
import { useTags } from '@/features/tags/useTags';
import {
  INCOME_SOURCES,
  INCOME_SOURCE_IDS,
  type CategoryId,
  type IncomeSourceId,
} from '@/shared/categories';
import { CURRENCIES, type CurrencyCode } from '@/shared/currencies';
import { dayTitle, today } from '@/shared/date';
import { parseAmount } from '@/shared/money';
import { SpinnerIcon } from '@/shared/icons';
import { CurrencyPicker } from '@/shared/ui/CurrencyPicker';
import type { EntryType } from '@/shared/types';

type Props = {
  budgetId: string;
  user: User;
  baseCurrency: CurrencyCode;
  type: EntryType;
  currency: CurrencyCode;
  categoryId: CategoryId;
  sourceId: IncomeSourceId;
  onType: (type: EntryType) => void;
  onCurrency: (currency: CurrencyCode) => void;
  onCategory: (categoryId: CategoryId) => void;
  onSource: (sourceId: IncomeSourceId) => void;
  onClose: () => void;
  amountRef?: RefObject<HTMLInputElement | null>;
  autoFocusAmount?: boolean;
};

const chipClass = (active: boolean) =>
  `h-36 rounded-xl border px-14 text-14 ${
    active ? 'border-foreground bg-foreground text-background' : 'border-border text-foreground'
  }`;

export const EntryForm = ({
  budgetId,
  user,
  baseCurrency,
  type,
  currency,
  categoryId,
  sourceId,
  onType,
  onCurrency,
  onCategory,
  onSource,
  onClose,
  amountRef,
  autoFocusAmount = false,
}: Props) => {
  const [amount, setAmount] = useState('');
  const [tagId, setTagId] = useState<string | null>(null);
  const [newTag, setNewTag] = useState<string | null>(null);
  const categories = useOrderedCategories();
  const [comment, setComment] = useState('');
  const [date, setDate] = useState(today());
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const ownRef = useRef<HTMLInputElement>(null);
  const amountField = amountRef ?? ownRef;

  const tags = useTags(budgetId);
  const income = type === 'income';
  const cents = CURRENCIES[currency].minorUnits > 0;
  const amountMinor = parseAmount(amount, currency);
  const ready = amountMinor !== null && amountMinor > 0 && !saving;
  const categoryTags = tags.filter((tag) => tag.categoryId === categoryId);

  const save = async () => {
    if (amountMinor === null || amountMinor <= 0) {
      return;
    }

    setSaving(true);
    setError(null);

    try {
      await addEntry({
        budgetId,
        user,
        type,
        amountMinor,
        currency,
        baseCurrency,
        date,
        categoryId: income ? null : categoryId,
        sourceId: income ? sourceId : null,
        tagId: income ? null : tagId,
        comment,
      });
      setAmount('');
      setComment('');
      setTagId(null);
      setDate(today());
      setSaving(false);
      onClose();
    } catch (reason: unknown) {
      setError(reason instanceof Error ? reason.message : 'Не удалось записать');
      setSaving(false);
    }
  };

  const addTag = async (title: string) => {
    if (title.trim() === '') {
      setNewTag(null);
      return;
    }

    const created = await createTag(budgetId, categoryId, title.trim(), user.uid);

    setTagId(created.id);
    setNewTag(null);
  };

  return (
    <div className="flex flex-1 flex-col pt-safe pb-safe">
      <div className="flex items-center justify-between px-20">
        <button type="button" onClick={onClose} className="py-6 text-15 text-ink-subtle">
          Отмена
        </button>
        <div className="text-15 font-medium">{income ? 'Новое пополнение' : 'Новая трата'}</div>
        <div className="w-56" />
      </div>

      <div className="flex gap-6 px-20 pt-18">
        <button
          type="button"
          onClick={() => onType('expense')}
          className={`h-40 flex-1 rounded-2xl border text-15 ${
            income
              ? 'border-border text-foreground'
              : 'border-foreground bg-foreground font-medium text-background'
          }`}
        >
          Трата
        </button>
        <button
          type="button"
          onClick={() => onType('income')}
          className={`h-40 flex-1 rounded-2xl border text-15 ${
            income
              ? 'border-foreground bg-foreground font-medium text-background'
              : 'border-border text-foreground'
          }`}
        >
          Пополнение
        </button>
      </div>

      <div
        onClick={() => amountField.current?.focus()}
        className="grid grid-cols-[1fr_auto_1fr] items-baseline px-20 pt-24"
      >
        <div />
        <input
          ref={amountField}
          value={amount}
          onChange={(event) => setAmount(event.target.value.replace('.', ','))}
          autoFocus={autoFocusAmount}
          inputMode="decimal"
          enterKeyHint="done"
          placeholder={cents ? '0,00' : '0'}
          aria-label={income ? 'Сумма пополнения' : 'Сумма траты'}
          className={`tabular w-260 text-center text-54 leading-60 font-semibold tracking-tight outline-none ${
            income && amount !== '' ? 'text-positive' : ''
          }`}
        />
        <div className="justify-self-end">
          <CurrencyPicker value={currency} onPick={onCurrency} size="text-24" align="right" />
        </div>
      </div>

      <div className="flex flex-wrap gap-8 px-20 pt-10">
        {income
          ? INCOME_SOURCE_IDS.map((id) => (
              <button
                key={id}
                type="button"
                onClick={() => onSource(id)}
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
                  onCategory(category.id);
                  setTagId(null);
                }}
                className={chipClass(category.id === categoryId)}
              >
                {category.title}
              </button>
            ))}
      </div>

      {income ? null : (
        <div className="flex flex-wrap items-center gap-8 px-20 pt-12">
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

          {newTag === null ? (
            <button
              type="button"
              onClick={() => setNewTag('')}
              aria-label="Новый тег"
              className="flex size-36 items-center justify-center rounded-md border border-dashed border-border text-ink-subtle"
            >
              +
            </button>
          ) : (
            <input
              value={newTag}
              onChange={(event) => setNewTag(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Enter') {
                  void addTag(newTag);
                }

                if (event.key === 'Escape') {
                  setNewTag(null);
                }
              }}
              onBlur={() => void addTag(newTag)}
              autoFocus
              placeholder="Новый тег"
              aria-label="Название тега"
              className="h-36 w-140 rounded-md bg-surface-soft px-12 text-16 outline-none"
            />
          )}
        </div>
      )}

      <div className="mx-20 mt-16 border-y border-border">
        <div className="relative flex h-48 items-center justify-between">
          <span className="text-15 text-ink-subtle">Дата</span>
          <span className="text-15 font-medium">{dayTitle(date)}</span>
          <input
            type="date"
            value={date}
            onChange={(event) => setDate(event.target.value || today())}
            onClick={(event) => event.currentTarget.showPicker?.()}
            aria-label="Дата операции"
            className="absolute inset-0 w-full opacity-0"
          />
        </div>
        <div className="h-1 bg-border-soft" />
        <div className="flex h-48 items-center">
          <input
            value={comment}
            onChange={(event) => setComment(event.target.value)}
            placeholder="Комментарий"
            aria-label={income ? 'Комментарий к пополнению' : 'Комментарий к трате'}
            className="w-full text-16 outline-none"
          />
        </div>
      </div>

      <div className="flex-1" />

      {error ? <div className="px-20 pb-10 text-13 text-negative">{error}</div> : null}

      <div className="px-20 pt-14">
        <button
          type="button"
          disabled={!ready}
          onClick={() => void save()}
          className={`flex h-52 w-full items-center justify-center rounded-lg text-16 font-medium ${
            ready ? 'bg-foreground text-background' : 'bg-surface-sunken text-ink-faint'
          }`}
        >
          {saving ? <SpinnerIcon /> : 'Добавить'}
        </button>
      </div>
    </div>
  );
};
