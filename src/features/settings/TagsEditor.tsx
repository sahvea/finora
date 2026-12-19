import { useState } from 'react';

import { useAuth } from '@/features/auth/useAuth';
import { useBudgetContext } from '@/features/budget/useBudgetContext';
import { createTag, removeTag } from '@/features/tags/tagsApi';
import { useTags } from '@/features/tags/useTags';
import { CATEGORY_LIST, type CategoryId } from '@/shared/categories';
import { ChevronDownIcon, CloseIcon } from '@/shared/icons';

export const TagsEditor = () => {
  const { user } = useAuth();
  const { budgetId } = useBudgetContext();
  const tags = useTags(budgetId);
  const [opened, setOpened] = useState<CategoryId | ''>('');
  const [draft, setDraft] = useState('');

  const add = async (categoryId: CategoryId) => {
    const title = draft.trim();

    if (title === '' || !budgetId || !user) {
      return;
    }

    setDraft('');
    await createTag(budgetId, categoryId, title, user.uid);
  };

  return (
    <div className="border-t border-border">
      {CATEGORY_LIST.map((category) => {
        const own = tags.filter((tag) => tag.categoryId === category.id);
        const open = opened === category.id;

        return (
          <div key={category.id} className="border-b border-border-soft">
            <button
              type="button"
              onClick={() => {
                setOpened(open ? '' : category.id);
                setDraft('');
              }}
              className="flex h-52 w-full items-center justify-between gap-12 text-left"
            >
              <span className="text-16 font-medium">{category.title}</span>
              <span className="flex items-center gap-10 text-14 text-ink-subtle">
                {own.length === 0 ? 'нет тегов' : own.length}
                <ChevronDownIcon className={`text-ink-faint ${open ? 'rotate-180' : ''}`} />
              </span>
            </button>

            {open ? (
              <div className="flex flex-col gap-12 pb-18">
                {own.length > 0 ? (
                  <div className="flex flex-wrap gap-8">
                    {own.map((tag) => (
                      <div
                        key={tag.id}
                        className="flex h-36 items-center gap-4 rounded-md bg-surface-soft pr-6 pl-12"
                      >
                        <span className="text-14">{tag.title}</span>
                        <button
                          type="button"
                          onClick={() => void (budgetId && removeTag(budgetId, tag.id))}
                          aria-label={`Удалить тег ${tag.title}`}
                          className="flex size-26 items-center justify-center rounded-sm text-ink-subtle hover:text-foreground"
                        >
                          <CloseIcon className="size-10" />
                        </button>
                      </div>
                    ))}
                  </div>
                ) : null}

                <div className="flex items-center gap-8">
                  <input
                    value={draft}
                    onChange={(event) => setDraft(event.target.value)}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter') {
                        void add(category.id);
                      }
                    }}
                    placeholder="Новый тег"
                    aria-label="Название нового тега"
                    className="h-40 flex-1 rounded-md border border-dashed border-bar px-12 text-16 outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => void add(category.id)}
                    className="h-40 rounded-md bg-foreground px-14 text-14 font-medium text-background"
                  >
                    Добавить
                  </button>
                </div>
              </div>
            ) : null}
          </div>
        );
      })}
    </div>
  );
};
