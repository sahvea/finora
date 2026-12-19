import { collection, onSnapshot, orderBy, query, where } from 'firebase/firestore';
import { useEffect, useState } from 'react';

import { db } from '@/shared/firebase';
import { daysInMonth } from '@/shared/date';
import type { Entry, EntryWithId } from '@/shared/types';

export const useRangeEntries = (budgetId: string | null, from: string, to: string) => {
  const [entries, setEntries] = useState<EntryWithId[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!budgetId) {
      return;
    }

    const last = String(daysInMonth(to)).padStart(2, '0');

    return onSnapshot(
      query(
        collection(db, 'budgets', budgetId, 'entries'),
        where('date', '>=', `${from}-01`),
        where('date', '<=', `${to}-${last}`),
        orderBy('date', 'desc'),
      ),
      (snapshot) => {
        setEntries(snapshot.docs.map((item) => ({ id: item.id, ...(item.data() as Entry) })));
      },
      (reason) => {
        setError(reason.message);
      },
    );
  }, [budgetId, from, to]);

  return { entries, error };
};
