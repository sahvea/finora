export const CATEGORY_IDS = [
  'food',
  'home',
  'bills',
  'transport',
  'health',
  'fun',
  'other',
] as const;

export type CategoryId = (typeof CATEGORY_IDS)[number];

export const CATEGORIES: Record<CategoryId, { id: CategoryId; title: string }> = {
  food: { id: 'food', title: 'Еда' },
  home: { id: 'home', title: 'Дом' },
  bills: { id: 'bills', title: 'Счета' },
  transport: { id: 'transport', title: 'Транспорт' },
  health: { id: 'health', title: 'Здоровье' },
  fun: { id: 'fun', title: 'Развлечения' },
  other: { id: 'other', title: 'Прочее' },
};

export const CATEGORY_LIST = CATEGORY_IDS.map((id) => CATEGORIES[id]);

export const isCategoryId = (value: string | undefined): value is CategoryId =>
  value !== undefined && (CATEGORY_IDS as readonly string[]).includes(value);

export const INCOME_SOURCE_IDS = ['salary', 'transfer', 'gift', 'other'] as const;

export type IncomeSourceId = (typeof INCOME_SOURCE_IDS)[number];

export const INCOME_SOURCES: Record<IncomeSourceId, { id: IncomeSourceId; title: string }> = {
  salary: { id: 'salary', title: 'Зарплата' },
  transfer: { id: 'transfer', title: 'Перевод' },
  gift: { id: 'gift', title: 'Подарок' },
  other: { id: 'other', title: 'Прочее' },
};

export const orderedCategories = (use: Record<string, number> | undefined) =>
  [...CATEGORY_LIST].sort((first, second) => {
    const byUse = (use?.[second.id] ?? 0) - (use?.[first.id] ?? 0);

    return byUse === 0
      ? CATEGORY_IDS.indexOf(first.id) - CATEGORY_IDS.indexOf(second.id)
      : byUse;
  });
