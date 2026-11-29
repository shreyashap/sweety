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

  const lastDay = new Date(year, month, 0).getDate();

  return {
    from: `${year}-${pad(month)}-01`,
    to: `${year}-${pad(month)}-${pad(lastDay)}`
  };
};
