import { useState } from 'react';

import { setExclusions } from '@/features/budget/budgetApi';
import { useBudgetContext } from '@/features/budget/useBudgetContext';
import { useTags } from '@/features/tags/useTags';
import { CATEGORY_LIST, type CategoryId } from '@/shared/categories';
import { ChevronDownIcon } from '@/shared/icons';
import { Switch } from '@/shared/ui/Switch';

export const ExcludedEditor = () => {
  const { budgetId, budget } = useBudgetContext();
  const tags = useTags(budgetId);
  const [opened, setOpened] = useState<CategoryId | ''>('');

  const excludedCategories = budget?.excludedCategories ?? [];
  const excludedTags = budget?.excludedTags ?? [];

  const save = (categories: string[], tagIds: string[]) => {
    if (!budgetId) {
      return;
    }

    void setExclusions(budgetId, { excludedCategories: categories, excludedTags: tagIds });
  };

  const flipCategory = (categoryId: CategoryId, counted: boolean) =>
    save(
      counted
        ? excludedCategories.filter((id) => id !== categoryId)
        : [...excludedCategories, categoryId],
      excludedTags,
    );

  const flipTag = (tagId: string, counted: boolean) =>
    save(
      excludedCategories,
      counted ? excludedTags.filter((id) => id !== tagId) : [...excludedTags, tagId],
    );

  return (
    <div className="border-t border-border">
      {CATEGORY_LIST.map((category) => {
        const own = tags.filter((tag) => tag.categoryId === category.id);
        const counted = !excludedCategories.includes(category.id);
        const offTags = own.filter((tag) => excludedTags.includes(tag.id)).length;
        const open = opened === category.id;

        return (
          <div key={category.id} className="border-b border-border-soft">
            <div className="flex h-52 items-center gap-12">
              <button
                type="button"
                onClick={() => setOpened(open ? '' : category.id)}
                className="flex h-52 min-w-0 flex-1 items-center gap-8 text-left"
              >
                <span className={`text-15 font-medium ${counted ? '' : 'text-ink-faint'}`}>
                  {category.title}
                </span>
                <span className="text-13 text-ink-faint">
                  {!counted ? 'выключена' : offTags > 0 ? `без ${offTags}` : ''}
                </span>
                <ChevronDownIcon className={`text-ink-faint ${open ? 'rotate-180' : ''}`} />
              </button>
              <Switch
                checked={counted}
                onChange={(next) => flipCategory(category.id, next)}
                label={`Учитывать категорию ${category.title}`}
              />
            </div>

            {open ? (
              <div className="flex flex-col gap-10 pb-14 pl-16">
                {own.length === 0 ? (
                  <div className="text-13 text-ink-faint">Тегов пока нет</div>
                ) : (
                  own.map((tag) => {
                    const on = counted && !excludedTags.includes(tag.id);

                    return (
                      <div key={tag.id} className="flex items-center gap-12">
                        <span
                          className={`min-w-0 flex-1 truncate text-14 ${on ? '' : 'text-ink-faint'}`}
                        >
                          {tag.title}
                        </span>
                        <Switch
                          checked={on}
                          onChange={(next) => flipTag(tag.id, next)}
                          label={`Учитывать тег ${tag.title}`}
                          small
                        />
                      </div>
                    );
                  })
                )}
              </div>
            ) : null}
          </div>
        );
      })}
    </div>
  );
};
