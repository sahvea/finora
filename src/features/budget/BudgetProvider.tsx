import { useMemo, type ReactNode } from 'react';

import { BudgetContext } from '@/features/budget/budgetContext';
import { useBudget } from '@/features/budget/useBudget';

export const BudgetProvider = ({ children }: { children: ReactNode }) => {
  const { budgetId, budget, error } = useBudget();
  const value = useMemo(() => ({ budgetId, budget, error }), [budgetId, budget, error]);

  return <BudgetContext value={value}>{children}</BudgetContext>;
};
