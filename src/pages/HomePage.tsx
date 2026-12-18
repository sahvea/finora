import { useEffect, useMemo, useRef, useState } from 'react';

import { useAuth } from '@/features/auth/useAuth';
import { useBudgetContext } from '@/features/budget/useBudgetContext';
import { EntryForm } from '@/features/entries/EntryForm';
import { useMonthEntries } from '@/features/entries/useMonthEntries';
import { useTags } from '@/features/tags/useTags';
import { BudgetHero } from '@/features/home/BudgetHero';
import { HomeDesktop } from '@/features/home/HomeDesktop';
import { MonthSwitcher } from '@/features/home/MonthSwitcher';
import { QuickAdd } from '@/features/home/QuickAdd';
import { TodayList } from '@/features/home/TodayList';
import type { CategoryId, IncomeSourceId } from '@/shared/categories';
import type { CurrencyCode } from '@/shared/currencies';
import { currentMonth, monthTitle, today } from '@/shared/date';
import { useMediaQuery } from '@/shared/useMediaQuery';
import { useScrollLock } from '@/shared/useScrollLock';
import type { EntryType } from '@/shared/types';

export const HomePage = () => {
  const { user } = useAuth();
  const { budgetId, budget, error } = useBudgetContext();
  const [month, setMonth] = useState(currentMonth());
  const { entries, error: entriesError } = useMonthEntries(budgetId, month);
  const wide = useMediaQuery('(min-width: 768px)');
  const tags = useTags(budgetId);

  const baseCurrency: CurrencyCode = budget?.baseCurrency ?? 'EUR';
  const [type, setType] = useState<EntryType>('expense');
  const [currency, setCurrency] = useState<CurrencyCode>(baseCurrency);
  const [categoryId, setCategoryId] = useState<CategoryId>('food');
  const [sourceId, setSourceId] = useState<IncomeSourceId>('salary');
  const [formOpen, setFormOpen] = useState(false);
  const [formKey, setFormKey] = useState(0);
  const amountField = useRef<HTMLInputElement>(null);

  useScrollLock(formOpen);

  useEffect(() => {
    const onPop = () => {
      setFormOpen(false);
      setFormKey((key) => key + 1);
    };

    window.addEventListener('popstate', onPop);

    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const openForm = () => {
    amountField.current?.focus();
    setFormOpen(true);
    window.history.pushState({ finoraForm: true }, '');
  };

  const closeForm = () => {
    setFormOpen(false);
    setFormKey((key) => key + 1);

    if ((window.history.state as { finoraForm?: boolean } | null)?.finoraForm) {
      window.history.back();
    }
  };

  const { spentMinor, incomeMinor } = useMemo(
    () =>
      entries.reduce(
        (totals, entry) =>
          entry.type === 'expense'
            ? { ...totals, spentMinor: totals.spentMinor + entry.baseAmountMinor }
            : { ...totals, incomeMinor: totals.incomeMinor + entry.baseAmountMinor },
        { spentMinor: 0, incomeMinor: 0 },
      ),
    [entries],
  );

  const tagTitles = useMemo(
    () => Object.fromEntries(tags.map((tag) => [tag.id, tag.title])),
    [tags],
  );

  const todayEntries = useMemo(() => entries.filter((entry) => entry.date === today()), [entries]);

  const averageMinor = useMemo(() => {
    const days = new Set(entries.filter((entry) => entry.type === 'expense').map((e) => e.date));

    return days.size === 0 ? 0 : Math.round(spentMinor / days.size);
  }, [entries, spentMinor]);

  if (error ?? entriesError) {
    return (
      <div className="flex flex-1 flex-col gap-10 px-20 pt-safe">
        <div className="text-17 font-semibold">Не удалось открыть пространство</div>
        <div className="text-13 text-ink-subtle">{error ?? entriesError}</div>
      </div>
    );
  }

  if (!budgetId || !budget || !user) {
    return <div className="flex flex-1 items-center justify-center text-14 text-ink-faint">…</div>;
  }

  if (wide) {
    return (
      <div className="flex flex-1 flex-col">
        <div className="mx-auto flex w-full max-w-1400 flex-wrap items-end justify-between gap-20 px-40 pt-28">
          <BudgetHero
            budgetId={budgetId}
            baseCurrency={baseCurrency}
            limitMinor={budget.monthlyLimitMinor}
            spentMinor={spentMinor}
            compact
          />
          <MonthSwitcher month={month} onChange={setMonth} framed />
        </div>

        <HomeDesktop
          budgetId={budgetId}
          user={user}
          baseCurrency={baseCurrency}
          entries={entries}
          spentMinor={spentMinor}
          incomeMinor={incomeMinor}
          averageMinor={averageMinor}
          monthLabel={monthTitle(month)}
        />
      </div>
    );
  }

  return (
    <div className="flex flex-1 flex-col">
      <div className="flex items-center justify-between px-20 pt-safe">
        <div className="text-15 font-semibold tracking-tight">{budget.name}</div>
        <MonthSwitcher month={month} onChange={setMonth} />
      </div>

      <div className="px-20 pt-24 pb-16">
        <BudgetHero
          budgetId={budgetId}
          baseCurrency={baseCurrency}
          limitMinor={budget.monthlyLimitMinor}
          spentMinor={spentMinor}
        />
      </div>

      <QuickAdd
        type={type}
        currency={currency}
        categoryId={categoryId}
        sourceId={sourceId}
        onType={setType}
        onCurrency={setCurrency}
        onCategory={setCategoryId}
        onSource={setSourceId}
        onOpen={openForm}
      />

      <div className="px-20 pt-10 pb-12">
        <TodayList
          day={today()}
          entries={todayEntries}
          baseCurrency={baseCurrency}
          tagTitles={tagTitles}
        />
      </div>

      <div
        className={`fixed inset-0 z-40 flex h-dvh flex-col overflow-y-auto overscroll-contain bg-background ${
          formOpen ? '' : 'pointer-events-none opacity-0'
        }`}
      >
        <EntryForm
          key={formKey}
          budgetId={budgetId}
          user={user}
          baseCurrency={baseCurrency}
          type={type}
          currency={currency}
          categoryId={categoryId}
          sourceId={sourceId}
          onType={setType}
          onCurrency={setCurrency}
          onCategory={setCategoryId}
          onSource={setSourceId}
          onClose={closeForm}
          amountRef={amountField}
        />
      </div>
    </div>
  );
};
