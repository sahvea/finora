import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';

import { CURRENCY_CODES, type CurrencyCode } from '@/shared/currencies';
import { db } from '@/shared/firebase';
import type { RatesDoc } from '@/shared/types';

const SOURCE = 'fawazahmed0/currency-api';

const endpoint = (date: string, base: CurrencyCode) =>
  `https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@${date}/v1/currencies/${base.toLowerCase()}.json`;

const docId = (date: string, base: CurrencyCode) => `${date}_${base}`;

export const today = () => new Date().toISOString().slice(0, 10);

export const fetchRates = async (date: string, base: CurrencyCode) => {
  const response = await fetch(endpoint(date, base));

  if (!response.ok) {
    throw new Error(`Курсы на ${date} недоступны`);
  }

  const payload = (await response.json()) as Record<string, Record<string, number>>;
  const table = payload[base.toLowerCase()];

  if (!table) {
    throw new Error(`В ответе нет курсов для ${base}`);
  }

  const rates: Record<string, number> = {};

  for (const code of CURRENCY_CODES) {
    const value = code === base ? 1 : table[code.toLowerCase()];

    if (typeof value === 'number') {
      rates[code] = value;
    }
  }

  return rates;
};

export const loadRates = async (date: string, base: CurrencyCode) => {
  const reference = doc(db, 'rates', docId(date, base));
  const cached = await getDoc(reference);

  if (cached.exists()) {
    return (cached.data() as RatesDoc).rates;
  }

  const rates = await fetchRates(date, base);

  await setDoc(reference, {
    base,
    rates,
    source: SOURCE,
    fetchedAt: serverTimestamp(),
  });

  return rates;
};

export const rateFor = (rates: Record<string, number>, from: CurrencyCode, to: CurrencyCode) => {
  if (from === to) {
    return 1;
  }

  const fromRate = rates[from];
  const toRate = rates[to];

  if (!fromRate || !toRate) {
    return null;
  }

  return toRate / fromRate;
};
