import type { Timestamp } from 'firebase/firestore';

import type { CategoryId, IncomeSourceId } from '@/shared/categories';
import type { CurrencyCode } from '@/shared/currencies';

export type MemberRole = 'owner' | 'member';

export type Budget = {
  name: string;
  baseCurrency: CurrencyCode;
  monthlyLimitMinor: number;
  createdBy: string;
  createdAt: Timestamp | null;
  excludedCategories?: string[];
  excludedTags?: string[];
  categoryUse?: Record<string, number>;
};

export type Member = {
  role: MemberRole;
  name: string;
  joinedAt: Timestamp | null;
  inviteToken?: string;
};

export type Tag = {
  categoryId: CategoryId;
  title: string;
  createdBy: string;
  useCount?: number;
};

export type EntryType = 'expense' | 'income';

export type Entry = {
  type: EntryType;
  date: string;
  amountMinor: number;
  currency: CurrencyCode;
  rate: number;
  rateDate: string;
  baseAmountMinor: number;
  baseCurrency: CurrencyCode;
  categoryId: CategoryId | null;
  tagId: string | null;
  sourceId: IncomeSourceId | null;
  comment: string;
  authorUid: string;
  authorName: string;
  createdAt: Timestamp | null;
};

export type EntryWithId = Entry & { id: string };

export type RatesDoc = {
  base: CurrencyCode;
  rates: Record<string, number>;
  source: string;
  fetchedAt: Timestamp | null;
};

export type Invite = {
  createdBy: string;
  expiresAt: Timestamp;
  usedBy: string | null;
};
