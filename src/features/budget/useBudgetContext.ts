import { use } from 'react';

import { BudgetContext } from '@/features/budget/budgetContext';

export const useBudgetContext = () => {
  const value = use(BudgetContext);

  if (!value) {
    throw new Error('useBudgetContext вызван вне BudgetProvider');
  }

  return value;
};
