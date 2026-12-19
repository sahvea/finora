import { useState } from 'react';

import { EntryCard } from '@/features/entries/EntryCard';
import type { CurrencyCode } from '@/shared/currencies';
import type { EntryWithId } from '@/shared/types';

export const useEntryCard = (baseCurrency: CurrencyCode, tagTitles: Record<string, string>) => {
  const [picked, setPicked] = useState<EntryWithId | null>(null);

  const card =
    picked === null ? null : (
      <EntryCard
        entry={picked}
        baseCurrency={baseCurrency}
        tagTitle={picked.tagId ? tagTitles[picked.tagId] : undefined}
        onClose={() => setPicked(null)}
      />
    );

  return { open: setPicked, card };
};
