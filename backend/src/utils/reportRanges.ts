import type { ReportRange, ReportType } from '../types';

const pad = (value: number): string => String(value).padStart(2, '0');

export const getReportRange = (type: ReportType, date: string): ReportRange => {
  const [year, month] = date.split('-').map(Number);

  if (type === 'daily') {
    return { from: date, to: date };
  }

  if (type === 'month-to-date') {
    return { from: `${year}-${pad(month)}-01`, to: date };
  }

  const previousYear = month === 1 ? year - 1 : year;
  const previousMonth = month === 1 ? 12 : month - 1;
  const lastDay = new Date(previousYear, previousMonth, 0).getDate();

  return {
    from: `${previousYear}-${pad(previousMonth)}-01`,
    to: `${previousYear}-${pad(previousMonth)}-${pad(lastDay)}`
  };
};
