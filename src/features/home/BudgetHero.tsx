import { useState } from 'react';

import { setMonthlyLimit } from '@/features/budget/budgetApi';
import type { CurrencyCode } from '@/shared/currencies';
import { currencySign, formatAmountOnly, formatMinor, parseAmount } from '@/shared/money';

type Props = {
  budgetId: string;
  baseCurrency: CurrencyCode;
  limitMinor: number;
  spentMinor: number;
  compact?: boolean;
};

export const BudgetHero = ({
  budgetId,
  baseCurrency,
  limitMinor,
  spentMinor,
  compact = false,
}: Props) => {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState('');

  const restMinor = limitMinor - spentMinor;
  const share = limitMinor > 0 ? Math.round((spentMinor / limitMinor) * 100) : 0;
  const barShare = Math.min(share, 100);

  const saveLimit = async () => {
    const parsed = parseAmount(draft, baseCurrency);

    if (parsed === null) {
      return;
    }

    await setMonthlyLimit(budgetId, parsed);
    setEditing(false);
    setDraft('');
  };

  if (editing || limitMinor === 0) {
    return (
      <div className="flex flex-col gap-10">
        <div className="text-13 text-ink-subtle">Лимит на месяц</div>
        <div className="flex items-baseline gap-10">
          <input
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            inputMode="decimal"
            placeholder="0,00"
            aria-label="Лимит на месяц"
            className="tabular w-180 text-38 outline-none"
          />
          <button
            type="button"
            onClick={() => void saveLimit()}
            className="h-34 rounded-md border border-border px-14 text-13"
          >
            Сохранить
          </button>
        </div>
        <div className="text-12 text-ink-faint">
          {limitMinor === 0
            ? 'Пока лимит не задан — от него считается остаток месяца'
            : `Сейчас ${formatMinor(limitMinor, baseCurrency)}`}
        </div>
      </div>
    );
  }

  const tone = restMinor < 0 ? 'text-negative' : 'text-positive';

  const openEditor = () => {
    setDraft('');
    setEditing(true);
  };

  if (compact) {
    return (
      <div>
        <div className="text-13 text-ink-subtle">Осталось до конца месяца</div>
        <button
          type="button"
          onClick={openEditor}
          aria-label="Изменить лимит на месяц"
          className={`mt-8 flex items-baseline gap-8 ${tone}`}
        >
          <span className="tabular text-52 leading-52 font-semibold tracking-tight">
            {formatAmountOnly(restMinor, baseCurrency)}
          </span>
          <span className="text-22 font-medium">{currencySign(baseCurrency)}</span>
        </button>
      </div>
    );
  }

  return (
    <div>
      <div className="text-13 text-ink-subtle">Осталось до конца месяца</div>

      <div className={`mt-6 flex items-baseline gap-8 ${tone}`}>
        <span className="tabular text-44 leading-44 font-semibold tracking-tight">
          {formatAmountOnly(restMinor, baseCurrency)}
        </span>
        <span className="text-20 font-medium">{currencySign(baseCurrency)}</span>
      </div>

      <button
        type="button"
        onClick={openEditor}
        className="mt-14 flex w-full items-center justify-between text-13 text-ink-subtle"
      >
        <span>
          Потрачено {formatMinor(spentMinor, baseCurrency)} из{' '}
          {formatMinor(limitMinor, baseCurrency)}
        </span>
        <span className={`tabular ${share > 100 ? 'text-negative' : ''}`}>{share}%</span>
      </button>

      <div className="mt-8 h-3 overflow-hidden rounded-sm bg-surface-sunken">
        <div className="h-3 bg-foreground" style={{ width: `${barShare}%` }} />
      </div>
    </div>
  );
};
