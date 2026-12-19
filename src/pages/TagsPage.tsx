import { Link } from 'react-router';

import { TagsEditor } from '@/features/settings/TagsEditor';
import { ChevronLeftIcon } from '@/shared/icons';

export const TagsPage = () => (
  <div className="min-h-0 flex-1 overflow-y-auto pb-24">
    <div className="px-20 pt-safe">
      <div className="flex h-36 items-center gap-12">
        <Link
          to="/settings"
          aria-label="Назад к настройкам"
          className="-ml-8 flex size-36 items-center justify-center"
        >
          <ChevronLeftIcon />
        </Link>
        <div className="text-17 font-semibold tracking-tight">Категории и теги</div>
      </div>
    </div>

    <div className="px-20 pt-10 pb-18 text-13 leading-19 text-ink-subtle">
      Теги уточняют трату внутри категории. У каждой категории свои — добавляйте и удаляйте что
      угодно.
    </div>

    <div className="px-20">
      <TagsEditor />
    </div>
  </div>
);
