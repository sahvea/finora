import type { User } from 'firebase/auth';
import { Link } from 'react-router';
import { useState } from 'react';

import { addEntry } from '@/features/entries/entriesApi';
import { useEntryCard } from '@/features/entries/useEntryCard';
import { useOrderedCategories } from '@/features/budget/useOrderedCategories';
import { useTags } from '@/features/tags/useTags';
import {
  CATEGORY_LIST,
  INCOME_SOURCES,
  INCOME_SOURCE_IDS,
  type CategoryId,
  type IncomeSourceId,
} from '@/shared/categories';
import type { CurrencyCode } from '@/shared/currencies';
import { dayTitle, today } from '@/shared/date';
import { entryMeta, entryTitle } from '@/shared/entryLabels';
import { SpinnerIcon } from '@/shared/icons';
import { formatMinor, formatSignedMinor, parseAmount } from '@/shared/money';
import { CurrencyPicker } from '@/shared/ui/CurrencyPicker';
import { Dropdown } from '@/shared/ui/Dropdown';
import type { EntryType, EntryWithId } from '@/shared/types';

type Props = {
  budgetId: string;
  user: User;
  baseCurrency: CurrencyCode;
  entries: EntryWithId[];
  spentMinor: number;
  incomeMinor: number;
  averageMinor: number;
  monthLabel: string;
};

export const HomeDesktop = ({
  budgetId,
  user,
  baseCurrency,
  entries,
  spentMinor,
  incomeMinor,
  averageMinor,
  monthLabel,
}: Props) => {
  const [type, setType] = useState<EntryType>('expense');
  const [amount, setAmount] = useState('');
  const [currency, setCurrency] = useState<CurrencyCode>(baseCurrency);
  const [categoryId, setCategoryId] = useState<CategoryId>('food');
  const [sourceId, setSourceId] = useState<IncomeSourceId>('salary');
  const [tagId, setTagId] = useState<string>('');
  const [comment, setComment] = useState('');
  const [date, setDate] = useState(today());
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const tags = useTags(budgetId);
  const categories = useOrderedCategories();
  const tagTitles = Object.fromEntries(tags.map((tag) => [tag.id, tag.title]));
  const { open, card } = useEntryCard(baseCurrency, tagTitles);
  const income = type === 'income';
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
        tagId: income || tagId === '' ? null : tagId,
        comment,
      });
      setAmount('');
      setComment('');
    } catch (reason: unknown) {
      setError(reason instanceof Error ? reason.message : 'Не удалось записать');
    } finally {
      setSaving(false);
    }
  };

  const days = [...new Set(entries.map((entry) => entry.date))].slice(0, 3);

  const byCategory = CATEGORY_LIST.map((category) => ({
    ...category,
    sum: entries
      .filter((entry) => entry.type === 'expense' && entry.categoryId === category.id)
      .reduce((total, entry) => total + entry.baseAmountMinor, 0),
  }))
    .filter((category) => category.sum > 0)
    .sort((first, second) => second.sum - first.sum);

  return (
    <div className="mx-auto flex w-full max-w-1400 flex-col gap-28 px-40 pt-28 pb-48">
      <div className="flex flex-wrap items-end gap-20">
        <div className="flex gap-6">
          <button
            type="button"
            onClick={() => setType('expense')}
            className={`h-36 rounded-xl border px-16 text-14 ${
              income
                ? 'border-border'
                : 'border-foreground bg-foreground font-medium text-background'
            }`}
          >
            Трата
          </button>
          <button
            type="button"
            onClick={() => setType('income')}
            className={`h-36 rounded-xl border px-16 text-14 ${
              income
                ? 'border-foreground bg-foreground font-medium text-background'
                : 'border-border'
            }`}
          >
            Пополнение
          </button>
        </div>
      </div>

      <div className="flex flex-wrap items-stretch rounded-lg border border-border">
        <div className="w-280 shrink-0 px-20 py-14">
          <label htmlFor="desktop-amount" className="block text-12 text-ink-subtle">
            {income ? 'Сумма пополнения' : 'Сумма'}
          </label>
          <div className="mt-4 flex items-baseline gap-6">
            <input
              id="desktop-amount"
              value={amount}
              onChange={(event) => setAmount(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Enter' && ready) {
                  void save();
                }
              }}
              inputMode="decimal"
              placeholder="0,00"
              className="tabular w-full text-26 font-semibold tracking-tight outline-none"
            />
            <CurrencyPicker value={currency} onPick={setCurrency} size="text-16" align="right" />
          </div>
        </div>

        {income ? (
          <div className="min-w-160 flex-1 border-l border-border px-20 py-14">
            <label htmlFor="desktop-source" className="block text-12 text-ink-subtle">
              Источник
            </label>
            <div className="mt-6">
              <Dropdown
                id="desktop-source"
                label="Источник"
                value={sourceId}
                options={INCOME_SOURCE_IDS.map((id) => ({
                  value: id,
                  title: INCOME_SOURCES[id].title,
                }))}
                onPick={(next) => setSourceId(next as IncomeSourceId)}
                size="inline"
                clearable={false}
              />
            </div>
          </div>
        ) : (
          <>
            <div className="min-w-160 flex-1 border-l border-border px-20 py-14">
              <label htmlFor="desktop-category" className="block text-12 text-ink-subtle">
                Категория
              </label>
              <div className="mt-6">
                <Dropdown
                  id="desktop-category"
                  label="Категория"
                  value={categoryId}
                  options={categories.map((category) => ({
                    value: category.id,
                    title: category.title,
                  }))}
                  onPick={(next) => {
                    setCategoryId(next as CategoryId);

                    if (tags.find((tag) => tag.id === tagId)?.categoryId !== next) {
                      setTagId('');
                    }
                  }}
                  size="inline"
                  clearable={false}
                />
              </div>
            </div>

            <div className="min-w-160 flex-1 border-l border-border px-20 py-14">
              <label htmlFor="desktop-tag" className="block text-12 text-ink-subtle">
                Тег
              </label>
              <div className="mt-6">
                <Dropdown
                  id="desktop-tag"
                  label="без тега"
                  value={tagId}
                  options={categoryTags.map((tag) => ({ value: tag.id, title: tag.title }))}
                  onPick={setTagId}
                  size="inline"
                  allLabel="без тега"
                />
              </div>
            </div>
          </>
        )}

        <div className="relative w-170 shrink-0 border-l border-border px-20 py-14">
          <label htmlFor="desktop-date" className="block text-12 text-ink-subtle">
            Дата
          </label>
          <div className="mt-6 text-16 font-medium leading-24">{dayTitle(date)}</div>
          <input
            id="desktop-date"
            type="date"
            value={date}
            onChange={(event) => setDate(event.target.value || today())}
            onClick={(event) => event.currentTarget.showPicker?.()}
            aria-label="Дата операции"
            className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
          />
        </div>

        <div className="w-280 shrink-0 border-l border-border px-20 py-14">
          <label htmlFor="desktop-note" className="block text-12 text-ink-subtle">
            Комментарий
          </label>
          <input
            id="desktop-note"
            value={comment}
            onChange={(event) => setComment(event.target.value)}
            placeholder="Необязательно"
            className="mt-6 w-full text-16 leading-24 outline-none"
          />
        </div>

        <div className="flex items-center p-14">
          <button
            type="button"
            disabled={!ready}
            onClick={() => void save()}
            className={`flex h-48 w-130 items-center justify-center rounded-md text-15 font-medium ${
              ready ? 'bg-foreground text-background' : 'bg-surface-sunken text-ink-faint'
            }`}
          >
            {saving ? <SpinnerIcon /> : 'Добавить'}
          </button>
        </div>
      </div>

      <div className="text-13 text-ink-subtle">{error ?? 'Enter — добавить'}</div>

      <div className="flex flex-wrap gap-40">
        {[
          { label: `Потрачено в ${monthLabel.toLowerCase()}`, value: spentMinor, positive: false },
          { label: 'В среднем за день', value: averageMinor, positive: false },
          { label: 'Приход', value: incomeMinor, positive: true },
        ].map((stat) => (
          <div key={stat.label} className="min-w-150 flex-1">
            <div className="text-13 text-ink-subtle">{stat.label}</div>
            <div
              className={`tabular mt-6 text-26 font-semibold tracking-tight ${
                stat.positive && stat.value > 0 ? 'text-positive' : ''
              }`}
            >
              {stat.positive && stat.value > 0
                ? formatSignedMinor(stat.value, baseCurrency)
                : formatMinor(stat.value, baseCurrency)}
            </div>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap gap-48">
        <div className="min-w-0 flex-999 basis-440">
          <div className="flex items-baseline justify-between gap-16">
            <div className="text-15 font-medium">Последние траты</div>
            <Link to="/history" className="text-14 text-ink-subtle">
              Вся история
            </Link>
          </div>

          {days.length === 0 ? (
            <div className="mt-22 text-14 text-ink-subtle">В этом месяце записей пока нет</div>
          ) : (
            days.map((day) => {
              const rows = entries.filter((entry) => entry.date === day);
              const total = rows.reduce(
                (sum, entry) =>
                  sum + (entry.type === 'income' ? entry.baseAmountMinor : -entry.baseAmountMinor),
                0,
              );

              return (
                <div key={day} className="mt-22">
                  <div className="flex items-baseline justify-between pb-8 text-13 text-ink-subtle">
                    <span>{dayTitle(day)}</span>
                    <span className="tabular">{formatSignedMinor(total, baseCurrency)}</span>
                  </div>
                  {rows.map((entry) => (
                    <button
                      key={entry.id}
                      type="button"
                      onClick={() => open(entry)}
                      className="flex w-full items-center gap-16 border-t border-border-soft py-12 text-left"
                    >
                      <div className="min-w-0 flex-2 truncate text-15 font-medium">
                        {entryTitle(entry)}
                      </div>
                      <div className="min-w-0 flex-1 truncate text-14 text-ink-subtle">
                        {entryMeta(entry, entry.tagId ? tagTitles[entry.tagId] : undefined)}
                      </div>
                      <div className="w-90 text-14 text-ink-subtle">{entry.authorName}</div>
                      <div
                        className={`tabular w-110 text-right text-16 font-medium ${
                          entry.type === 'income' ? 'text-positive' : ''
                        }`}
                      >
                        {entry.type === 'income' ? '+' : '−'}
                        {formatMinor(entry.baseAmountMinor, baseCurrency)}
                      </div>
                    </button>
                  ))}
                </div>
              );
            })
          )}
        </div>

        <div className="min-w-240 flex-1 basis-260">
          <div className="text-15 font-medium">По категориям</div>
          <div className="mt-22 flex flex-col gap-18">
            {byCategory.length === 0 ? (
              <div className="text-14 text-ink-subtle">Пока нечего показать</div>
            ) : (
              byCategory.map((category) => (
                <div key={category.id}>
                  <div className="flex items-baseline justify-between gap-12 text-14">
                    <span>{category.title}</span>
                    <span className="tabular font-medium">
                      {formatMinor(category.sum, baseCurrency)}
                    </span>
                  </div>
                  <div className="mt-8 h-3 overflow-hidden rounded-sm bg-surface-sunken">
                    <div
                      className="h-3 bg-foreground"
                      style={{ width: `${Math.round((category.sum / spentMinor) * 100)}%` }}
                    />
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {card}
    </div>
  );
};
