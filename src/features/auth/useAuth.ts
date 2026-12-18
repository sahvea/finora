import { use } from 'react';

import { AuthContext } from '@/features/auth/authContext';

export const useAuth = () => {
  const value = use(AuthContext);

  if (!value) {
    throw new Error('useAuth вызван вне AuthProvider');
  }

  return value;
};
