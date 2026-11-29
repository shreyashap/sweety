import { API_ROUTES } from '../constants/app'
import { api } from './api'
import type { PaginatedReadings, Reading, ReadingInput, Report } from '../types'

export const fetchReadings = (date: string): Promise<{ readings: Reading[] }> =>
  api.get<{ readings: Reading[] }>(`${API_ROUTES.readings}?date=${encodeURIComponent(date)}`)

export const fetchReadingHistory = (page: number, limit: number): Promise<PaginatedReadings> =>
  api.get<PaginatedReadings>(`${API_ROUTES.readingsHistory}?page=${page}&limit=${limit}`)

export const createReading = (input: ReadingInput): Promise<{ reading: Reading }> =>
  api.post<{ reading: Reading }>(API_ROUTES.readings, input)

export const updateReading = (id: string, input: ReadingInput): Promise<{ reading: Reading }> =>
  api.put<{ reading: Reading }>(`${API_ROUTES.readings}/${id}`, input)

export const deleteReading = (id: string): Promise<void> => api.delete(`${API_ROUTES.readings}/${id}`)

export const fetchReports = async (date: string): Promise<Report[]> => {
  const query = `?date=${encodeURIComponent(date)}`
  const [daily, monthToDate, monthly] = await Promise.all([
    api.get<{ report: Report }>(`${API_ROUTES.reports.daily}${query}`),
    api.get<{ report: Report }>(`${API_ROUTES.reports.monthToDate}${query}`),
    api.get<{ report: Report }>(`${API_ROUTES.reports.monthly}${query}`)
  ])

  return [daily.report, monthToDate.report, monthly.report]
}
