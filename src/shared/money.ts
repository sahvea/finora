import { CURRENCIES, type CurrencyCode } from '@/shared/currencies';

export const minorFactor = (code: CurrencyCode) => (CURRENCIES[code].minorUnits === 0 ? 1 : 100);

export const parseAmount = (input: string, code: CurrencyCode) => {
  const cleaned = input.replace(/\s/g, '').replace(',', '.');

  if (cleaned === '' || !/^\d*\.?\d*$/.test(cleaned)) {
    return null;
  }

  const amount = Number(cleaned);

  if (!Number.isFinite(amount)) {
    return null;
  }

  return Math.round(amount * minorFactor(code));
};

export const formatMinor = (amountMinor: number, code: CurrencyCode) => {
  const fractionDigits = CURRENCIES[code].minorUnits;

  return new Intl.NumberFormat('ru-RU', {
    style: 'currency',
    currency: code,
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
  }).format(amountMinor / minorFactor(code));
};

export const formatSignedMinor = (amountMinor: number, code: CurrencyCode) => {
  const formatted = formatMinor(Math.abs(amountMinor), code);

  return amountMinor < 0 ? `−${formatted}` : `+${formatted}`;
};

export const convertMinor = (
  amountMinor: number,
  from: CurrencyCode,
  to: CurrencyCode,
  rate: number,
) => {
  const amount = amountMinor / minorFactor(from);

  return Math.round(amount * rate * minorFactor(to));
};
