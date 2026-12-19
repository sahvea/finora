import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  serverTimestamp,
  setDoc,
  Timestamp,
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
  const own = await getDocs(collection(db, 'users', uid, 'budgets'));
  const ids = own.docs.map((item) => item.id);

  return ids.find((id) => id !== uid) ?? ids[0] ?? null;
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

export const setExclusions = (
  budgetId: string,
  excluded: { excludedCategories: string[]; excludedTags: string[] },
) => updateDoc(doc(db, 'budgets', budgetId), excluded);

const INVITE_DAYS = 7;

export const createInvite = async (budgetId: string, uid: string) => {
  const token = crypto.randomUUID();

  await setDoc(doc(db, 'budgets', budgetId, 'invites', token), {
    createdBy: uid,
    expiresAt: Timestamp.fromMillis(Date.now() + INVITE_DAYS * 24 * 60 * 60 * 1000),
    usedBy: null,
  });

  return token;
};

export const joinBudget = async (user: User, budgetId: string, token: string) => {
  await setDoc(doc(db, 'budgets', budgetId, 'members', user.uid), {
    role: 'member',
    name: user.displayName ?? user.email ?? 'Участник',
    joinedAt: serverTimestamp(),
    inviteToken: token,
  });

  await setDoc(doc(db, 'users', user.uid, 'budgets', budgetId), {
    addedAt: serverTimestamp(),
  });
};

export const removeMember = (budgetId: string, memberId: string) =>
  deleteDoc(doc(db, 'budgets', budgetId, 'members', memberId));

export const forgetBudget = (uid: string, budgetId: string) =>
  deleteDoc(doc(db, 'users', uid, 'budgets', budgetId));
