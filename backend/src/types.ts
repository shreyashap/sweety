export const SLOTS = [
  'morning_fasting',
  'after_breakfast',
  'after_lunch',
  'after_dinner'
] as const;

export type Slot = (typeof SLOTS)[number];

export const SLOT_LABELS: Record<Slot, string> = {
  morning_fasting: 'Morning (fasting)',
  after_breakfast: 'After breakfast',
  after_lunch: 'After lunch',
  after_dinner: 'After dinner'
};

export interface AuthUser {
  id: string;
  name: string;
  email: string;
}

export interface Reading {
  id: string;
  userId: string;
  date: string;
  slot: Slot;
  value: number;
  createdAt: string;
  updatedAt: string;
}

export interface CreateReadingInput {
  date: string;
  slot: Slot;
  value: number;
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNext: boolean;
  hasPrevious: boolean;
}

export interface PaginatedReadings {
  readings: Reading[];
  pagination: Pagination;
}

export type ReportType = 'daily' | 'month-to-date' | 'monthly';

export interface ReportRange {
  from: string;
  to: string;
}

export interface ReportSummary {
  highest: number | null;
  lowest: number | null;
  average: number | null;
  count: number;
}

interface BaseReport {
  type: ReportType;
  range: ReportRange;
  summary: ReportSummary;
  message?: string;
}

export interface DailyReport extends BaseReport {
  type: 'daily';
  readings: Reading[];
}

export interface PeriodReport extends BaseReport {
  type: 'month-to-date' | 'monthly';
}

export type Report = DailyReport | PeriodReport;

declare global {
  namespace Express {
    interface Request {
      user?: AuthUser;
    }
  }
}

export {};
