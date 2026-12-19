import { Link } from 'react-router';

import { ExcludedEditor } from '@/features/settings/ExcludedEditor';
import { ChevronLeftIcon } from '@/shared/icons';

export const ExcludedPage = () => (
  <div className="min-h-0 flex-1 overflow-y-auto pb-24">
    <div className="px-20 pt-safe">
      <div className="flex h-36 items-center gap-10">
        <Link
          to="/settings"
          aria-label="Назад к настройкам"
          className="-ml-8 flex size-36 items-center justify-center"
        >
          <ChevronLeftIcon />
        </Link>
        <div className="text-17 font-semibold tracking-tight">Не учитывать в статистике</div>
      </div>
    </div>

    <div className="px-20 pt-10 pb-16 text-13 leading-19 text-ink-subtle">
      Исключённые траты остаются в истории и в остатке месяца, но не попадают в графики и доли.
      Можно выключить категорию целиком или отдельные теги внутри неё.
    </div>

    <div className="px-20">
      <ExcludedEditor />
    </div>
  </div>
);
