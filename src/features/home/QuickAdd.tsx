import {
  INCOME_SOURCES,
  INCOME_SOURCE_IDS,
  type CategoryId,
  type IncomeSourceId,
} from '@/shared/categories';
import { useOrderedCategories } from '@/features/budget/useOrderedCategories';
import type { CurrencyCode } from '@/shared/currencies';
import { CurrencyPicker } from '@/shared/ui/CurrencyPicker';
import type { EntryType } from '@/shared/types';

type Props = {
  type: EntryType;
  currency: CurrencyCode;
  categoryId: CategoryId;
  sourceId: IncomeSourceId;
  onType: (type: EntryType) => void;
  onCurrency: (currency: CurrencyCode) => void;
  onCategory: (categoryId: CategoryId) => void;
  onSource: (sourceId: IncomeSourceId) => void;
  onOpen: () => void;
};

const pillClass = (active: boolean) =>
  `flex h-30 items-center rounded-2xl border px-12 text-13 ${
    active
      ? 'border-foreground bg-foreground font-medium text-background'
      : 'border-border text-foreground'
  }`;

const chipClass = (active: boolean) =>
  `h-36 rounded-xl border px-14 text-14 ${
    active ? 'border-foreground bg-foreground text-background' : 'border-border text-foreground'
  }`;

export const QuickAdd = ({
  type,
  currency,
  categoryId,
  sourceId,
  onType,
  onCurrency,
  onCategory,
  onSource,
  onOpen,
}: Props) => {
  const income = type === 'income';
  const categories = useOrderedCategories();

  return (
    <div className="flex flex-col gap-14 border-y border-border px-20 py-16">
      <div className="flex gap-6">
        <button type="button" onClick={() => onType('expense')} className={pillClass(!income)}>
          Трата
        </button>
        <button type="button" onClick={() => onType('income')} className={pillClass(income)}>
          Пополнение
        </button>
      </div>

      <div className="flex items-baseline gap-8">
        <button
          type="button"
          onClick={onOpen}
          aria-label={income ? 'Ввести сумму пополнения' : 'Ввести сумму траты'}
          className="tabular min-w-0 flex-1 text-left text-38 leading-38 font-semibold tracking-tight text-ink-faint"
        >
          0,00
        </button>
        <CurrencyPicker value={currency} onPick={onCurrency} size="text-22" align="right" />
      </div>

      <div className="flex flex-wrap gap-8">
        {income
          ? INCOME_SOURCE_IDS.map((id) => (
              <button
                key={id}
                type="button"
                onClick={() => onSource(id)}
                className={chipClass(id === sourceId)}
              >
                {INCOME_SOURCES[id].title}
              </button>
            ))
          : categories.map((category) => (
              <button
                key={category.id}
                type="button"
                onClick={() => onCategory(category.id)}
                className={chipClass(category.id === categoryId)}
              >
                {category.title}
              </button>
            ))}
      </div>
    </div>
  );
};
