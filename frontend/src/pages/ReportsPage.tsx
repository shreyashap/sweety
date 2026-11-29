import { useEffect, useState } from 'react'
import Alert from '../components/Alert'
import Card from '../components/Card'
import MonthlyReportCard from '../components/MonthlyReportCard'
import ReportCard from '../components/ReportCard'
import Spinner from '../components/Spinner'
import { MESSAGES } from '../constants/app'
import { INPUT_CLASS } from '../constants/styles'
import { fetchReports } from '../lib/queries'
import { formatDisplayDate, isFutureDate, toDateInputValue } from '../utils/dates'
import { getErrorMessage } from '../utils/errors'
import type { Report } from '../types'

export default function ReportsPage() {
  const today = toDateInputValue()
  const [date, setDate] = useState(today)
  const [reports, setReports] = useState<Report[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const dateError = isFutureDate(date) ? MESSAGES.futureDate : error

  useEffect(() => {
    if (isFutureDate(date)) {
      return
    }

    let ignore = false

    fetchReports(date)
      .then((data) => {
        if (!ignore) {
          setReports(data)
          setError(null)
          setLoading(false)
        }
      })
      .catch((caught) => {
        if (!ignore) {
          setReports([])
          setError(getErrorMessage(caught, MESSAGES.loadError))
          setLoading(false)
        }
      })

    return () => {
      ignore = true
    }
  }, [date])

  const handleDateChange = (nextDate: string) => {
    setDate(nextDate)
    setError(null)
    setLoading(!isFutureDate(nextDate))
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">Reports</h1>
          <p className="mt-1 text-sm text-slate-500">
            Summaries for {formatDisplayDate(date)} and the surrounding periods.
          </p>
        </div>
        <div>
          <label htmlFor="report-date" className="mb-1 block text-xs font-medium text-slate-600">
            Date
          </label>
          <input
            id="report-date"
            type="date"
            max={today}
            value={date}
            onChange={(event) => handleDateChange(event.target.value)}
            className={`${INPUT_CLASS} sm:w-44`}
          />
        </div>
      </div>

      {dateError ? <Alert message={dateError} /> : null}

      {loading ? (
        <Card>
          <div className="flex justify-center py-12">
            <Spinner />
          </div>
        </Card>
      ) : (
        <div className="grid gap-5">
          {reports.map((report) =>
            report.type === 'monthly' ? (
              <MonthlyReportCard key={report.type} report={report} />
            ) : (
              <ReportCard key={report.type} report={report} />
            )
          )}
        </div>
      )}
    </div>
  )
}
