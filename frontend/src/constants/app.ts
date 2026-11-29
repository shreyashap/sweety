import type { ReportType, Slot } from '../types'

export const ROUTES = {
  login: '/login',
  register: '/register',
  readings: '/readings',
  reports: '/reports'
} as const

export const API_ROUTES = {
  auth: {
    register: '/auth/register',
    login: '/auth/login',
    logout: '/auth/logout',
    me: '/auth/me'
  },
  readings: '/readings',
  readingsHistory: '/readings/history',
  reports: {
    daily: '/reports/daily',
    monthToDate: '/reports/month-to-date',
    monthly: '/reports/monthly'
  }
} as const

export const SLOTS: Slot[] = [
  'morning_fasting',
  'after_breakfast',
  'after_lunch',
  'after_dinner'
]

export const SLOT_LABELS: Record<Slot, string> = {
  morning_fasting: 'Morning (fasting)',
  after_breakfast: 'After breakfast',
  after_lunch: 'After lunch',
  after_dinner: 'After dinner'
}

export const SLOT_BADGE_CLASSES: Record<Slot, string> = {
  morning_fasting: 'bg-amber-50 text-amber-700 ring-amber-200',
  after_breakfast: 'bg-sky-50 text-sky-700 ring-sky-200',
  after_lunch: 'bg-brand-50 text-brand-700 ring-brand-200',
  after_dinner: 'bg-violet-50 text-violet-700 ring-violet-200'
}

export const NAV_ITEMS = [
  { label: 'Readings', to: ROUTES.readings },
  { label: 'Reports', to: ROUTES.reports }
] as const

export const MESSAGES = {
  nameRequired: 'Please enter your name.',
  emailRequired: 'Please enter your email address.',
  passwordRequired: 'Please enter your password.',
  passwordTooShort: 'Password must be at least 8 characters.',
  valueRequired: 'Please enter a glucose value.',
  invalidValue: 'Value must be between 40 and 600 mg/dl.',
  futureDate: 'Date cannot be in the future.',
  emptyReport: 'No readings found for this period.',
  emptyReadings: 'No readings recorded for this date.',
  emptyHistory: 'No readings recorded yet.',
  chartUnavailable: 'Chart data is unavailable for this report.',
  missingApiUrl: 'VITE_API_URL is not configured. Set it to the backend API URL and rebuild.',
  loadError: 'Something went wrong. Please try again.',
  saveError: 'Unable to save the reading. Please try again.'
} as const

export const REPORT_TYPES = ['daily', 'month-to-date', 'monthly'] as const

export const REPORT_META: Record<ReportType, { title: string; description: string }> = {
  daily: {
    title: 'Daily report',
    description: 'All readings recorded on the selected date.'
  },
  'month-to-date': {
    title: 'Month to date',
    description: 'From the first day of the month through the selected date.'
  },
  monthly: {
    title: 'Monthly report',
    description: 'The full calendar month containing the selected date.'
  }
}

export const UNIT = 'mg/dl'

export const CHART = {
  width: 720,
  height: 260,
  padding: { top: 20, right: 16, bottom: 40, left: 44 },
  maxLabels: 6,
  colors: { grid: '#e2e8f0', area: 'rgba(22, 184, 126, 0.14)' }
} as const

export const HISTORY_PAGE_SIZE = 5
