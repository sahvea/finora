import { useAuth } from '@/features/auth/useAuth';
import { BrandMark } from '@/shared/BrandMark';

export const SignInScreen = () => {
  const { signIn, error } = useAuth();

  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-24 px-32 text-center">
      <div className="flex flex-col items-center gap-10">
        <BrandMark size={96} className="mb-6" />
        <div className="text-20 font-semibold tracking-tight">Finora</div>
        <div className="text-14 text-ink-subtle">Траты и бюджет</div>
      </div>

      <button
        type="button"
        onClick={() => void signIn()}
        className="flex h-48 items-center gap-10 rounded-md bg-primary px-20 text-15 font-medium text-primary-foreground"
      >
        <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
          <path
            d="M9 7.4v3.3h4.6a4 4 0 0 1-1.7 2.6l2.7 2.1c1.6-1.5 2.5-3.6 2.5-6.2 0-.6-.1-1.2-.2-1.8H9Z"
            fill="currentColor"
          />
          <path
            d="M3.9 10.7 3.3 11l-2.1 1.7A8.9 8.9 0 0 0 9 17.9c2.4 0 4.4-.8 5.9-2.2l-2.7-2.1c-.8.5-1.8.8-3.2.8-2.4 0-4.5-1.6-5.2-3.8Z"
            fill="currentColor"
          />
          <path
            d="M1.2 5.3A8.8 8.8 0 0 0 .2 9c0 1.4.3 2.6 1 3.7l2.7-2.1a5.3 5.3 0 0 1 0-3.3Z"
            fill="currentColor"
          />
          <path
            d="M9 3.5c1.4 0 2.6.5 3.5 1.4l2.4-2.4A8.5 8.5 0 0 0 9 .1 8.9 8.9 0 0 0 1.2 5.3l2.7 2.1C4.5 5.1 6.6 3.5 9 3.5Z"
            fill="currentColor"
          />
        </svg>
        Войти через Google
      </button>

      {error ? <div className="text-13 text-negative">{error}</div> : null}
    </div>
  );
};
