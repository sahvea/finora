import { useAuth } from '@/features/auth/useAuth';

export const HomePage = () => {
  const { user, leave } = useAuth();

  return (
    <div className="flex flex-1 flex-col gap-24 px-20 pt-safe">
      <div className="flex flex-col gap-10">
        <div className="text-20 font-semibold tracking-tight">Главная</div>
        <div className="text-14 text-ink-subtle">Экран ещё не собран</div>
      </div>

      <div className="flex flex-col gap-10 border-t border-border-soft pt-20">
        <div className="text-13 text-ink-faint">Вход выполнен</div>
        <div className="text-15">{user?.displayName ?? user?.email ?? 'без имени'}</div>
        <div className="text-13 text-ink-subtle">{user?.email}</div>
        <button
          type="button"
          onClick={() => void leave()}
          className="mt-10 h-40 self-start rounded-md border border-border px-16 text-14"
        >
          Выйти
        </button>
      </div>
    </div>
  );
};
