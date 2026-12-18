import { collection, onSnapshot } from 'firebase/firestore';
import { useEffect, useState } from 'react';

import { db } from '@/shared/firebase';
import type { Tag } from '@/shared/types';

export type TagWithId = Tag & { id: string };

export const useTags = (budgetId: string | null) => {
  const [tags, setTags] = useState<TagWithId[]>([]);

  useEffect(() => {
    if (!budgetId) {
      return;
    }

    return onSnapshot(collection(db, 'budgets', budgetId, 'tags'), (snapshot) => {
      setTags(snapshot.docs.map((item) => ({ id: item.id, ...(item.data() as Tag) })));
    });
  }, [budgetId]);

  return tags;
};
