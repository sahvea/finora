import type { User } from 'firebase/auth';
import { createContext } from 'react';

export type AuthStatus = 'loading' | 'signed-in' | 'signed-out';

export type AuthValue = {
  user: User | null;
  status: AuthStatus;
  error: string | null;
  signIn: () => Promise<void>;
  leave: () => Promise<void>;
};

export const AuthContext = createContext<AuthValue | null>(null);
