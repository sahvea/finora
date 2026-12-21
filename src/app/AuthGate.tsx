import { Outlet } from 'react-router';

import { BudgetProvider } from '@/features/budget/BudgetProvider';
import { SignInScreen } from '@/features/auth/SignInScreen';
import { useAuth } from '@/features/auth/useAuth';
import { LoadingScreen } from '@/shared/ui/LoadingScreen';

export const AuthGate = () => {
  const { status } = useAuth();

  if (status === 'loading') {
    return <LoadingScreen />;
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
