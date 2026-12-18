import { collection, onSnapshot } from 'firebase/firestore';
import { useEffect, useState } from 'react';

import { db } from '@/shared/firebase';
import type { Member } from '@/shared/types';

export type MemberWithId = Member & { id: string };

export const useMembers = (budgetId: string | null) => {
  const [members, setMembers] = useState<MemberWithId[]>([]);

  useEffect(() => {
    if (!budgetId) {
      return;
    }

    return onSnapshot(collection(db, 'budgets', budgetId, 'members'), (snapshot) => {
      setMembers(snapshot.docs.map((item) => ({ id: item.id, ...(item.data() as Member) })));
    });
  }, [budgetId]);

  return members;
};
