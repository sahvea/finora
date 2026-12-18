import {
  collection,
  doc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import type { User } from 'firebase/auth';

import { db } from '@/shared/firebase';

const DEFAULT_BUDGET = {
  name: 'Finora',
  baseCurrency: 'EUR' as const,
  monthlyLimitMinor: 0,
};

const pending = new Map<string, Promise<string>>();

export const createBudget = async (user: User) => {
  const budgetRef = doc(db, 'budgets', user.uid);

  await setDoc(budgetRef, {
    ...DEFAULT_BUDGET,
    createdBy: user.uid,
    createdAt: serverTimestamp(),
  });

  await setDoc(doc(db, 'budgets', budgetRef.id, 'members', user.uid), {
    role: 'owner',
    name: user.displayName ?? user.email ?? 'Участник',
    joinedAt: serverTimestamp(),
  });

  await setDoc(doc(db, 'users', user.uid, 'budgets', budgetRef.id), {
    addedAt: serverTimestamp(),
  });

  return budgetRef.id;
};

export const findBudgetId = async (uid: string) => {
  const own = await getDocs(query(collection(db, 'users', uid, 'budgets'), limit(1)));

  return own.docs[0]?.id ?? null;
};

const resolveBudgetId = async (user: User) =>
  (await findBudgetId(user.uid)) ?? (await createBudget(user));

export const ensureBudgetId = (user: User) => {
  const running = pending.get(user.uid);

  if (running) {
    return running;
  }

  const task = resolveBudgetId(user).finally(() => pending.delete(user.uid));

  pending.set(user.uid, task);

  return task;
};

export const setMonthlyLimit = (budgetId: string, monthlyLimitMinor: number) =>
  updateDoc(doc(db, 'budgets', budgetId), { monthlyLimitMinor });

export const setBaseCurrency = (budgetId: string, baseCurrency: string) =>
  updateDoc(doc(db, 'budgets', budgetId), { baseCurrency });
