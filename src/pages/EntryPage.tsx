import { useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router';

import { useAuth } from '@/features/auth/useAuth';
import { useBudgetContext } from '@/features/budget/useBudgetContext';
import { EntryForm } from '@/features/entries/EntryForm';
import type { CategoryId, IncomeSourceId } from '@/shared/categories';
import { isCurrencyCode, type CurrencyCode } from '@/shared/currencies';
import type { EntryType } from '@/shared/types';

type Handover = {
  currency?: CurrencyCode;
  categoryId?: CategoryId;
  sourceId?: IncomeSourceId;
};

export const EntryPage = () => {
  const { kind } = useParams();
  const navigate = useNavigate();
  const { state } = useLocation();
  const { user } = useAuth();
  const { budgetId, budget } = useBudgetContext();
  const handover = (state ?? {}) as Handover;

  const [type, setType] = useState<EntryType>(kind === 'income' ? 'income' : 'expense');
  const [currency, setCurrency] = useState<CurrencyCode>(
    handover.currency && isCurrencyCode(handover.currency) ? handover.currency : 'EUR',
  );
  const [categoryId, setCategoryId] = useState<CategoryId>(handover.categoryId ?? 'food');
  const [sourceId, setSourceId] = useState<IncomeSourceId>(handover.sourceId ?? 'salary');

  if (!budgetId || !user) {
    return <div className="flex flex-1 items-center justify-center text-14 text-ink-faint">…</div>;
  }

  return (
    <EntryForm
      budgetId={budgetId}
      user={user}
      baseCurrency={budget?.baseCurrency ?? 'EUR'}
      type={type}
      currency={currency}
      categoryId={categoryId}
      sourceId={sourceId}
      onType={setType}
      onCurrency={setCurrency}
      onCategory={setCategoryId}
      onSource={setSourceId}
      onClose={() => navigate('/')}
      autoFocusAmount
    />
  );
};
