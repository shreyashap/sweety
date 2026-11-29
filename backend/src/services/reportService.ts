import { cache, reportCacheKey } from '../cache/cache';
import { readingRepository } from '../repositories/readingRepository';
import type { Reading, Report, ReportSummary, ReportType } from '../types';
import { getReportRange } from '../utils/reportRanges';

const EMPTY_MESSAGE = 'No readings found for this period.';

const summarize = (readings: Reading[]): ReportSummary => {
  if (readings.length === 0) {
    return { highest: null, lowest: null, average: null, count: 0 };
  }

  const values = readings.map((reading) => reading.value);
  const total = values.reduce((sum, value) => sum + value, 0);

  return {
    highest: Math.max(...values),
    lowest: Math.min(...values),
    average: Math.round((total / values.length) * 10) / 10,
    count: values.length
  };
};

const buildReport = async (
  userId: string,
  type: ReportType,
  date: string
): Promise<Report> => {
  const key = reportCacheKey(userId, type, date);
  const cached = await cache.get<Report>(key);

  if (cached) {
    return cached;
  }

  const range = getReportRange(type, date);
  const readings = await readingRepository.findByDateRange(userId, range.from, range.to);
  const summary = summarize(readings);
  const message = summary.count === 0 ? EMPTY_MESSAGE : undefined;
  const report: Report = {
    type,
    range,
    summary,
    readings,
    ...(message ? { message } : {})
  };

  await cache.set(key, report);
  return report;
};

export const reportService = {
  daily: (userId: string, date: string): Promise<Report> => buildReport(userId, 'daily', date),
  monthToDate: (userId: string, date: string): Promise<Report> =>
    buildReport(userId, 'month-to-date', date),
  monthly: (userId: string, date: string): Promise<Report> =>
    buildReport(userId, 'monthly', date)
};
