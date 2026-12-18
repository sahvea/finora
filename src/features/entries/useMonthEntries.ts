import { collection, onSnapshot, orderBy, query, where } from 'firebase/firestore';
import { useEffect, useState } from 'react';

import { db } from '@/shared/firebase';
import { monthBounds } from '@/shared/date';
import type { Entry, EntryWithId } from '@/shared/types';

export const useMonthEntries = (budgetId: string | null, month: string) => {
  const [entries, setEntries] = useState<EntryWithId[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!budgetId) {
      return;
    }

    const { start, end } = monthBounds(month);

    return onSnapshot(
      query(
        collection(db, 'budgets', budgetId, 'entries'),
        where('date', '>=', start),
        where('date', '<=', end),
        orderBy('date', 'desc'),
      ),
      (snapshot) => {
        const loaded = snapshot.docs.map((item) => ({ id: item.id, ...(item.data() as Entry) }));

        loaded.sort((first, second) => {
          if (first.date !== second.date) {
            return first.date < second.date ? 1 : -1;
          }

          return (
            (second.createdAt?.toMillis() ?? Infinity) - (first.createdAt?.toMillis() ?? Infinity)
          );
        });

        setEntries(loaded);
      },
      (reason) => {
        setError(reason.message);
      },
    );
  }, [budgetId, month]);

  return { entries, error };
};
