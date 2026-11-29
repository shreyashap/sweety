export type Slot = 'morning_fasting' | 'after_breakfast' | 'after_lunch' | 'after_dinner'

export type ReportType = 'daily' | 'month-to-date' | 'monthly'

export interface AuthUser {
  id: string
  name: string
  email: string
}

export interface Reading {
  id: string
  userId: string
  date: string
  slot: Slot
  value: number
  createdAt: string
  updatedAt: string
}

export interface ReadingInput {
  date: string
  slot: Slot
  value: number
}

export interface Pagination {
  page: number
  limit: number
  total: number
  totalPages: number
  hasNext: boolean
  hasPrevious: boolean
}

export interface PaginatedReadings {
  readings: Reading[]
  pagination: Pagination
}

export interface ReportRange {
  from: string
  to: string
}

export interface ReportSummary {
  highest: number | null
  lowest: number | null
  average: number | null
  count: number
}

export interface Report {
  type: ReportType
  range: ReportRange
  summary: ReportSummary
  readings?: Reading[]
  message?: string
}
