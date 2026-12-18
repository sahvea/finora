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
  const now = new Date();
  const yesterday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1);

  if (day === dayKey(now)) {
    return 'Сегодня';
  }

  if (day === dayKey(yesterday)) {
    return 'Вчера';
  }

  return `${Number(day.slice(8, 10))} ${MONTHS_GENITIVE[Number(day.slice(5, 7)) - 1]}`;
};

export const daysLeftInMonth = () => {
  const now = new Date();

  return new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate() - now.getDate();
};
