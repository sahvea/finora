import { useEffect, useState } from 'react';
import { useParams } from 'react-router';

import { useAuth } from '@/features/auth/useAuth';
import { joinBudget } from '@/features/budget/budgetApi';

export const JoinPage = () => {
  const { budgetId, token } = useParams();
  const { user } = useAuth();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!user || !budgetId || !token) {
      return;
    }

    joinBudget(user, budgetId, token)
      .then(() => {
        window.location.assign('/');
      })
      .catch((reason: unknown) => {
        setError(reason instanceof Error ? reason.message : 'Не удалось присоединиться');
      });
  }, [user, budgetId, token]);

  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-10 px-32 text-center">
      {error === null ? (
        <>
          <div className="text-17 font-semibold tracking-tight">Присоединяем к бюджету</div>
          <div className="text-13 text-ink-subtle">Секунду</div>
        </>
      ) : (
        <>
          <div className="text-17 font-semibold tracking-tight">Ссылка не сработала</div>
          <div className="text-13 text-ink-subtle">{error}</div>
          <div className="text-13 text-ink-faint">
            Возможно, приглашение устарело — попросите новое
          </div>
        </>
      )}
    </div>
  );
};
