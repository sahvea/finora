import { doc, onSnapshot } from 'firebase/firestore';
import { useEffect, useState } from 'react';

import { ensureBudgetId, forgetBudget } from '@/features/budget/budgetApi';
import { useAuth } from '@/features/auth/useAuth';
import { db } from '@/shared/firebase';
import type { Budget } from '@/shared/types';

type BudgetState = {
  budgetId: string | null;
  budget: Budget | null;
  loading: boolean;
  error: string | null;
};

export const useBudget = (): BudgetState => {
  const { user } = useAuth();
  const [budgetId, setBudgetId] = useState<string | null>(null);
  const [budget, setBudget] = useState<Budget | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!user) {
      return;
    }

    let cancelled = false;

    ensureBudgetId(user)
      .then((id) => {
        if (!cancelled) {
          setBudgetId(id);
        }
      })
      .catch((reason: unknown) => {
        if (!cancelled) {
          setError(reason instanceof Error ? reason.message : 'Не удалось открыть пространство');
        }
      });

    return () => {
      cancelled = true;
    };
  }, [user]);

  useEffect(() => {
    if (!budgetId) {
      return;
    }

    return onSnapshot(
      doc(db, 'budgets', budgetId),
      (snapshot) => {
        setBudget(snapshot.exists() ? (snapshot.data() as Budget) : null);
      },
      (reason) => {
        if (reason.code === 'permission-denied' && user) {
          void forgetBudget(user.uid, budgetId).then(() => window.location.assign('/'));
          return;
        }

        setError(reason.message);
      },
    );
  }, [budgetId, user]);

  return { budgetId, budget, loading: !budget && !error, error };
};
