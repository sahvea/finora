import { useBudgetContext } from '@/features/budget/useBudgetContext';
import { orderedCategories } from '@/shared/categories';

export const useOrderedCategories = () => {
  const { budget } = useBudgetContext();

  return orderedCategories(budget?.categoryUse);
};
