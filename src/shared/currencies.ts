export const CURRENCY_CODES = ['EUR', 'USD', 'RUB', 'JPY', 'RSD'] as const;

export type CurrencyCode = (typeof CURRENCY_CODES)[number];

type Currency = {
  code: CurrencyCode;
  sign: string;
  name: string;
  minorUnits: 0 | 2;
};

export const CURRENCIES: Record<CurrencyCode, Currency> = {
  EUR: { code: 'EUR', sign: '€', name: 'евро', minorUnits: 2 },
  USD: { code: 'USD', sign: '$', name: 'доллар', minorUnits: 2 },
  RUB: { code: 'RUB', sign: '₽', name: 'рубль', minorUnits: 2 },
  JPY: { code: 'JPY', sign: '¥', name: 'иена', minorUnits: 0 },
  RSD: { code: 'RSD', sign: 'дин.', name: 'динар', minorUnits: 2 },
};

export const isCurrencyCode = (value: string): value is CurrencyCode =>
  (CURRENCY_CODES as readonly string[]).includes(value);
