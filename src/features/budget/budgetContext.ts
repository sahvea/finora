import { createContext } from 'react';

import type { Budget } from '@/shared/types';

export type BudgetValue = {
  budgetId: string | null;
  budget: Budget | null;
  error: string | null;
};

export const BudgetContext = createContext<BudgetValue | null>(null);
