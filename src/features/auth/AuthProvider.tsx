import {
  getRedirectResult,
  onAuthStateChanged,
  signInWithPopup,
  signInWithRedirect,
  signOut,
  type User,
} from 'firebase/auth';
import { useEffect, useMemo, useState, type ReactNode } from 'react';

import { AuthContext, type AuthStatus, type AuthValue } from '@/features/auth/authContext';
import { auth, googleProvider } from '@/shared/firebase';

const isStandalone = () =>
  window.matchMedia('(display-mode: standalone)').matches ||
  (window.navigator as { standalone?: boolean }).standalone === true;

const messageOf = (reason: unknown) =>
  reason instanceof Error ? reason.message : 'Не удалось войти';

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [status, setStatus] = useState<AuthStatus>('loading');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getRedirectResult(auth).catch((reason: unknown) => {
      setError(messageOf(reason));
    });

    return onAuthStateChanged(auth, (next) => {
      setUser(next);
      setStatus(next ? 'signed-in' : 'signed-out');
    });
  }, []);

  const value = useMemo<AuthValue>(
    () => ({
      user,
      status,
      error,
      signIn: async () => {
        setError(null);

        try {
          if (isStandalone()) {
            await signInWithRedirect(auth, googleProvider);
            return;
          }

          await signInWithPopup(auth, googleProvider);
        } catch (reason: unknown) {
          setError(messageOf(reason));
        }
      },
      leave: async () => {
        await signOut(auth);
      },
    }),
    [user, status, error],
  );

  return <AuthContext value={value}>{children}</AuthContext>;
};
