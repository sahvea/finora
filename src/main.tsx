import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

import '@/index.css';

import { SetupNotice } from '@/app/SetupNotice';
import { isFirebaseConfigured } from '@/shared/firebaseConfig';

const container = document.getElementById('root');

if (!container) {
  throw new Error('Не найден #root в index.html');
}

const root = createRoot(container);

if (isFirebaseConfigured) {
  const { RouterProvider } = await import('react-router');
  const { router } = await import('@/app/router');
  const { AuthProvider } = await import('@/features/auth/AuthProvider');

  root.render(
    <StrictMode>
      <AuthProvider>
        <RouterProvider router={router} />
      </AuthProvider>
    </StrictMode>,
  );
} else {
  root.render(
    <StrictMode>
      <SetupNotice />
    </StrictMode>,
  );
}
