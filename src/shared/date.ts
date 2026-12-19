const MONTHS = [
  'Январь',
  'Февраль',
  'Март',
  'Апрель',
  'Май',
  'Июнь',
  'Июль',
  'Август',
  'Сентябрь',
  'Октябрь',
  'Ноябрь',
  'Декабрь',
];

const MONTHS_GENITIVE = [
  'января',
  'февраля',
  'марта',
  'апреля',
  'мая',
  'июня',
  'июля',
  'августа',
  'сентября',
  'октября',
  'ноября',
  'декабря',
];

const MONTHS_SHORT = [
  'янв',
  'фев',
  'мар',
  'апр',
  'май',
  'июн',
  'июл',
  'авг',
  'сен',
  'окт',
  'ноя',
  'дек',
];

const MONTHS_DATIVE = [
  'январю',
  'февралю',
  'марту',
  'апрелю',
  'маю',
  'июню',
  'июлю',
  'августу',
  'сентябрю',
  'октябрю',
  'ноябрю',
  'декабрю',
];

const pad = (value: number) => String(value).padStart(2, '0');

export const dayKey = (date: Date) =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

export const today = () => dayKey(new Date());

export const monthKey = (date: Date) => `${date.getFullYear()}-${pad(date.getMonth() + 1)}`;

export const currentMonth = () => monthKey(new Date());

export const monthBounds = (month: string) => ({ start: `${month}-01`, end: `${month}-31` });

export const monthTitle = (month: string) => MONTHS[Number(month.slice(5, 7)) - 1] ?? month;

export const shiftMonth = (month: string, step: number) => {
  const year = Number(month.slice(0, 4));
  const index = Number(month.slice(5, 7)) - 1 + step;

  return monthKey(new Date(year, index, 1));
};

export const dayTitle = (day: string) => {
  if (day === today()) {
    return 'Сегодня';
  }

  return `${Number(day.slice(8, 10))} ${MONTHS_GENITIVE[Number(day.slice(5, 7)) - 1]}`;
};

export const daysLeftInMonth = () => {
  const now = new Date();

  return new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate() - now.getDate();
};

export const monthIndex = (month: string) => Number(month.slice(5, 7)) - 1;

export const shortMonthTitle = (month: string) => MONTHS_SHORT[monthIndex(month)] ?? month;

export const monthDative = (month: string) => MONTHS_DATIVE[monthIndex(month)] ?? month;

export const monthOf = (day: string) => day.slice(0, 7);

export const monthYear = (month: string) => `${monthTitle(month)} ${month.slice(0, 4)}`;

export const daysInMonth = (month: string) =>
  new Date(Number(month.slice(0, 4)), monthIndex(month) + 1, 0).getDate();

export const countedDays = (month: string) =>
  month === currentMonth() ? new Date().getDate() : daysInMonth(month);

export const monthsUpTo = (month: string, count: number) =>
  Array.from({ length: count }, (_, step) => shiftMonth(month, step - count + 1));

export const yearOf = (month: string) => Number(month.slice(0, 4));

export const monthsOfYear = (year: number) =>
  Array.from({ length: 12 }, (_, index) => `${year}-${pad(index + 1)}`);
