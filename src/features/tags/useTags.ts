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
      const loaded = snapshot.docs.map((item) => ({ id: item.id, ...(item.data() as Tag) }));

      loaded.sort((first, second) => {
        const byUse = (second.useCount ?? 0) - (first.useCount ?? 0);

        return byUse === 0 ? first.title.localeCompare(second.title) : byUse;
      });

      setTags(loaded);
    });
  }, [budgetId]);

  return tags;
};
