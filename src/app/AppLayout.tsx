import { NavLink, Outlet } from 'react-router';

import { useBudgetContext } from '@/features/budget/useBudgetContext';
import { useMembers } from '@/features/budget/useMembers';
import { useMonthEntries } from '@/features/entries/useMonthEntries';
import { currentMonth } from '@/shared/date';
import { HistoryIcon, HomeIcon, SettingsIcon, StatsIcon } from '@/shared/icons';
import { formatMinor } from '@/shared/money';

const NAV = [
  { to: '/', label: 'Главная', Icon: HomeIcon, end: true },
  { to: '/history', label: 'История', Icon: HistoryIcon, end: false },
  { to: '/stats', label: 'Статистика', Icon: StatsIcon, end: false },
  { to: '/settings', label: 'Настройки', Icon: SettingsIcon, end: false },
];

export const AppLayout = () => {
  const { budgetId, budget } = useBudgetContext();
  const members = useMembers(budgetId);
  const { entries } = useMonthEntries(budgetId, currentMonth());
  const baseCurrency = budget?.baseCurrency ?? 'EUR';

  const spentBy = (uid: string) =>
    entries
      .filter((entry) => entry.type === 'expense' && entry.authorUid === uid)
      .reduce((sum, entry) => sum + entry.baseAmountMinor, 0);

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-hidden md:flex-row">
      <nav className="sticky top-0 hidden h-dvh w-280 shrink-0 flex-col gap-28 overflow-hidden border-r border-border p-24 md:flex">
        <div className="text-16 font-semibold tracking-tight">{budget?.name ?? 'Finora'}</div>

        <div className="flex flex-col gap-2">
          {NAV.map(({ to, label, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `flex h-38 items-center rounded-sm px-10 text-15 ${
                  isActive ? 'bg-accent font-medium text-foreground' : 'text-ink-subtle'
                }`
              }
            >
              {label}
            </NavLink>
          ))}
        </div>

        <div className="flex-1" />

        {members.length > 0 ? (
          <div className="flex max-h-240 min-h-0 flex-col gap-12 overflow-y-auto">
            <div className="text-12 text-ink-subtle">Общий бюджет</div>
            {members.map((member) => (
              <div key={member.id} className="flex items-baseline justify-between gap-12 text-14">
                <span>{member.name}</span>
                <span className="tabular text-ink-subtle">
                  {formatMinor(spentBy(member.id), baseCurrency)}
                </span>
              </div>
            ))}
          </div>
        ) : null}
      </nav>

      <main className="flex min-h-0 flex-1 flex-col overflow-y-auto">
        <Outlet />
      </main>

      <nav className="flex shrink-0 items-center justify-between border-t border-border bg-background px-28 pt-6 pb-safe md:hidden">
        {NAV.map(({ to, label, Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            aria-label={label}
            className={({ isActive }) =>
              `flex h-34 w-44 items-center justify-center ${
                isActive ? 'text-foreground' : 'text-ink-faint'
              }`
            }
          >
            <Icon />
          </NavLink>
        ))}
      </nav>
    </div>
  );
};
