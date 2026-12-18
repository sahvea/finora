import { Outlet } from 'react-router';

import { BudgetProvider } from '@/features/budget/BudgetProvider';
import { SignInScreen } from '@/features/auth/SignInScreen';
import { useAuth } from '@/features/auth/useAuth';

export const AuthGate = () => {
  const { status } = useAuth();

  if (status === 'loading') {
    return <div className="flex flex-1 items-center justify-center text-14 text-ink-faint">…</div>;
  }

  if (status === 'signed-out') {
    return <SignInScreen />;
  }

  return (
    <BudgetProvider>
      <Outlet />
    </BudgetProvider>
  );
};
