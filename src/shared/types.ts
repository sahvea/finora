import type { Timestamp } from 'firebase/firestore';

import type { CategoryId, IncomeSourceId } from '@/shared/categories';
import type { CurrencyCode } from '@/shared/currencies';

export type MemberRole = 'owner' | 'member';

export type Budget = {
  name: string;
  baseCurrency: CurrencyCode;
  monthlyLimitMinor: number;
  members: Record<string, MemberRole>;
  memberIds: string[];
  createdAt: Timestamp;
};

export type Tag = {
  categoryId: CategoryId;
  title: string;
  createdBy: string;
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
  createdAt: Timestamp;
};

export type RatesDoc = {
  base: CurrencyCode;
  rates: Record<string, number>;
  source: string;
  fetchedAt: Timestamp;
};

export type Invite = {
  budgetId: string;
  createdBy: string;
  expiresAt: Timestamp;
  usedBy: string | null;
};

export type ExcludedFromStats = {
  categoryIds: CategoryId[];
  tagIds: string[];
};
