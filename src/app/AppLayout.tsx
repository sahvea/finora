import { NavLink, Outlet } from 'react-router';

import { HistoryIcon, HomeIcon, SettingsIcon, StatsIcon } from '@/shared/icons';

const NAV = [
  { to: '/', label: 'Главная', Icon: HomeIcon, end: true },
  { to: '/history', label: 'История', Icon: HistoryIcon, end: false },
  { to: '/stats', label: 'Статистика', Icon: StatsIcon, end: false },
  { to: '/settings', label: 'Настройки', Icon: SettingsIcon, end: false },
];

export const AppLayout = () => (
  <div className="flex min-h-dvh flex-1 flex-col md:flex-row">
    <nav className="hidden w-260 shrink-0 flex-col gap-28 border-r border-border p-24 md:flex">
      <div className="text-16 font-semibold tracking-tight">Finora</div>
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
    </nav>

    <main className="flex flex-1 flex-col pb-0 md:pb-0">
      <Outlet />
    </main>

    <nav className="sticky bottom-0 flex items-center justify-between border-t border-border bg-background px-28 pt-10 pb-safe md:hidden">
      {NAV.map(({ to, label, Icon, end }) => (
        <NavLink
          key={to}
          to={to}
          end={end}
          aria-label={label}
          className={({ isActive }) =>
            `flex size-44 items-center justify-center ${isActive ? 'text-foreground' : 'text-ink-faint'}`
          }
        >
          <Icon />
        </NavLink>
      ))}
    </nav>
  </div>
);
