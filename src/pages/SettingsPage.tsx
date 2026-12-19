import { useState } from 'react';

import { useAuth } from '@/features/auth/useAuth';
import {
  createInvite,
  removeMember,
  setBaseCurrency,
  setMonthlyLimit,
} from '@/features/budget/budgetApi';
import { useBudgetContext } from '@/features/budget/useBudgetContext';
import { useMembers } from '@/features/budget/useMembers';
import { SettingsDesktop } from '@/features/settings/SettingsDesktop';
import { SettingsMobile } from '@/features/settings/SettingsMobile';
import { useTags } from '@/features/tags/useTags';
import { CATEGORIES, isCategoryId } from '@/shared/categories';
import type { CurrencyCode } from '@/shared/currencies';
import { useMediaQuery } from '@/shared/useMediaQuery';

export const SettingsPage = () => {
  const { user, leave } = useAuth();
  const { budgetId, budget, error } = useBudgetContext();
  const members = useMembers(budgetId);
  const tags = useTags(budgetId);
  const wide = useMediaQuery('(min-width: 768px)');
  const [inviting, setInviting] = useState(false);
  const [copied, setCopied] = useState(false);

  if (error) {
    return (
      <div className="flex flex-1 flex-col gap-10 px-20 pt-safe">
        <div className="text-17 font-semibold">Не удалось открыть настройки</div>
        <div className="text-13 text-ink-subtle">{error}</div>
      </div>
    );
  }

  if (!budgetId || !budget || !user) {
    return <div className="flex flex-1 items-center justify-center text-14 text-ink-faint">…</div>;
  }

  const baseCurrency = budget.baseCurrency;
  const excludedCategories = budget.excludedCategories ?? [];
  const excludedTags = budget.excludedTags ?? [];

  const excludedTitles = [
    ...excludedCategories.filter(isCategoryId).map((id) => CATEGORIES[id].title),
    ...excludedTags.map((id) => tags.find((tag) => tag.id === id)?.title ?? 'тег'),
  ];

  const invite = async () => {
    setInviting(true);
    setCopied(false);

    try {
      const token = await createInvite(budgetId, user.uid);
      const link = `${window.location.origin}/join/${budgetId}/${token}`;

      await navigator.clipboard.writeText(link).then(
        () => {
          setCopied(true);
          window.setTimeout(() => setCopied(false), 3000);
        },
        () => undefined,
      );
    } finally {
      setInviting(false);
    }
  };

  const shared = {
    name: user.displayName ?? 'Участник',
    email: user.email ?? '',
    limitMinor: budget.monthlyLimitMinor,
    baseCurrency,
    members,
    uid: user.uid,
    tagCount: `${tags.length} ${tags.length === 1 ? 'тег' : 'тегов'}`,
    onLimit: (minor: number) => void setMonthlyLimit(budgetId, minor),
    onCurrency: (code: CurrencyCode) => void setBaseCurrency(budgetId, code),
    onInvite: () => void invite(),
    inviting,
    copied,
    onLeave: () => void leave(),
    canRemove: members.find((member) => member.id === user.uid)?.role === 'owner',
    onRemove: (memberId: string) => void removeMember(budgetId, memberId),
  };

  return wide ? (
    <SettingsDesktop {...shared} excludedTitles={excludedTitles} />
  ) : (
    <SettingsMobile {...shared} excludedCount={excludedTitles.length} />
  );
};
