export const SetupNotice = () => (
  <div className="flex min-h-dvh flex-col items-center justify-center gap-10 px-32 text-center">
    <div className="text-17 font-semibold">Firebase не настроен</div>
    <div className="text-14 text-ink-subtle">
      Скопируйте .env.example в .env.local и заполните ключи проекта
    </div>
  </div>
);
