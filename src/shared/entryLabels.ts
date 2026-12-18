import { CATEGORIES, INCOME_SOURCES } from '@/shared/categories';
import type { Entry } from '@/shared/types';

export const entryTitle = (entry: Entry) => {
  if (entry.comment !== '') {
    return entry.comment;
  }

  if (entry.type === 'income') {
    return entry.sourceId ? INCOME_SOURCES[entry.sourceId].title : 'Пополнение';
  }

  return entry.categoryId ? CATEGORIES[entry.categoryId].title : 'Без категории';
};

export const entryMeta = (entry: Entry, tagTitle?: string) => {
  if (entry.type === 'income') {
    const source = entry.sourceId ? INCOME_SOURCES[entry.sourceId].title : null;

    return source ? `Пополнение · ${source.toLowerCase()}` : 'Пополнение';
  }

  const category = entry.categoryId ? CATEGORIES[entry.categoryId].title : 'Без категории';

  return tagTitle ? `${category} · ${tagTitle}` : category;
};
