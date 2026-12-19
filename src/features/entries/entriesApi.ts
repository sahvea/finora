import type { User } from 'firebase/auth';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  increment,
  serverTimestamp,
  updateDoc,
} from 'firebase/firestore';

import { loadRates, rateFor } from '@/features/rates/rates';
import type { CategoryId, IncomeSourceId } from '@/shared/categories';
import type { CurrencyCode } from '@/shared/currencies';
import { db } from '@/shared/firebase';
import { convertMinor } from '@/shared/money';
import type { EntryType, EntryWithId } from '@/shared/types';

type NewEntry = {
  budgetId: string;
  user: User;
  type: EntryType;
  amountMinor: number;
  currency: CurrencyCode;
  baseCurrency: CurrencyCode;
  date: string;
  categoryId?: CategoryId | null;
  sourceId?: IncomeSourceId | null;
  tagId?: string | null;
  comment?: string;
};

export const addEntry = async ({
  budgetId,
  user,
  type,
  amountMinor,
  currency,
  baseCurrency,
  date,
  categoryId = null,
  sourceId = null,
  tagId = null,
  comment = '',
}: NewEntry) => {
  const sameCurrency = currency === baseCurrency;
  const rates = sameCurrency ? null : await loadRates(date, baseCurrency);
  const rate = rates ? rateFor(rates, currency, baseCurrency) : 1;

  if (rate === null) {
    throw new Error(`Нет курса ${currency} к ${baseCurrency} на ${date}`);
  }

  const created = await addDoc(collection(db, 'budgets', budgetId, 'entries'), {
    type,
    date,
    amountMinor,
    currency,
    rate,
    rateDate: date,
    baseAmountMinor: convertMinor(amountMinor, currency, baseCurrency, rate),
    baseCurrency,
    categoryId,
    tagId,
    sourceId,
    comment,
    authorUid: user.uid,
    authorName: user.displayName ?? user.email ?? 'Участник',
    createdAt: serverTimestamp(),
  });

  if (categoryId) {
    void updateDoc(doc(db, 'budgets', budgetId), {
      [`categoryUse.${categoryId}`]: increment(1),
    });
  }

  if (tagId) {
    void updateDoc(doc(db, 'budgets', budgetId, 'tags', tagId), { useCount: increment(1) });
  }

  return created;
};

type EntryChanges = {
  type: EntryType;
  amountMinor: number;
  currency: CurrencyCode;
  date: string;
  categoryId: CategoryId | null;
  sourceId: IncomeSourceId | null;
  tagId: string | null;
  comment: string;
};

export const updateEntry = async (
  budgetId: string,
  entry: EntryWithId,
  changes: EntryChanges,
  baseCurrency: CurrencyCode,
) => {
  const sameCurrency = changes.currency === baseCurrency;
  const keepRate =
    sameCurrency ||
    (changes.currency === entry.currency && changes.date === entry.rateDate && entry.rate > 0);

  const rates = keepRate ? null : await loadRates(changes.date, baseCurrency);
  const rate = sameCurrency
    ? 1
    : keepRate
      ? entry.rate
      : rateFor(rates!, changes.currency, baseCurrency);

  if (rate === null) {
    throw new Error(`Нет курса ${changes.currency} к ${baseCurrency} на ${changes.date}`);
  }

  await updateDoc(doc(db, 'budgets', budgetId, 'entries', entry.id), {
    ...changes,
    rate,
    rateDate: changes.date,
    baseAmountMinor: convertMinor(changes.amountMinor, changes.currency, baseCurrency, rate),
    baseCurrency,
  });

  if (entry.categoryId !== changes.categoryId) {
    if (entry.categoryId) {
      void updateDoc(doc(db, 'budgets', budgetId), {
        [`categoryUse.${entry.categoryId}`]: increment(-1),
      });
    }

    if (changes.categoryId) {
      void updateDoc(doc(db, 'budgets', budgetId), {
        [`categoryUse.${changes.categoryId}`]: increment(1),
      });
    }
  }

  if (entry.tagId !== changes.tagId) {
    if (entry.tagId) {
      void updateDoc(doc(db, 'budgets', budgetId, 'tags', entry.tagId), {
        useCount: increment(-1),
      });
    }

    if (changes.tagId) {
      void updateDoc(doc(db, 'budgets', budgetId, 'tags', changes.tagId), {
        useCount: increment(1),
      });
    }
  }
};

export const removeEntry = async (budgetId: string, entry: EntryWithId) => {
  await deleteDoc(doc(db, 'budgets', budgetId, 'entries', entry.id));

  if (entry.categoryId) {
    void updateDoc(doc(db, 'budgets', budgetId), {
      [`categoryUse.${entry.categoryId}`]: increment(-1),
    });
  }

  if (entry.tagId) {
    void updateDoc(doc(db, 'budgets', budgetId, 'tags', entry.tagId), { useCount: increment(-1) });
  }
};
