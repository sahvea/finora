import { createBrowserRouter } from 'react-router';

import { AppLayout } from '@/app/AppLayout';
import { AuthGate } from '@/app/AuthGate';
import { EntryPage } from '@/pages/EntryPage';
import { CategoryStatsPage } from '@/pages/CategoryStatsPage';
import { HistoryPage } from '@/pages/HistoryPage';
import { HomePage } from '@/pages/HomePage';
import { ExcludedPage } from '@/pages/ExcludedPage';
import { JoinPage } from '@/pages/JoinPage';
import { SettingsPage } from '@/pages/SettingsPage';
import { TagsPage } from '@/pages/TagsPage';
import { StatsPage } from '@/pages/StatsPage';

export const router = createBrowserRouter(
  [
    {
      element: <AuthGate />,
      children: [
        { path: 'new/:kind', element: <EntryPage /> },
        { path: 'join/:budgetId/:token', element: <JoinPage /> },
        {
          element: <AppLayout />,
          children: [
            { index: true, element: <HomePage /> },
            { path: 'history', element: <HistoryPage /> },
            { path: 'stats', element: <StatsPage /> },
            { path: 'stats/:categoryId', element: <CategoryStatsPage /> },
            { path: 'settings', element: <SettingsPage /> },
            { path: 'settings/tags', element: <TagsPage /> },
            { path: 'settings/excluded', element: <ExcludedPage /> },
          ],
        },
      ],
    },
  ],
  { basename: import.meta.env.BASE_URL },
);
