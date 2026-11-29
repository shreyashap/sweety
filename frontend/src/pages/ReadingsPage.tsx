import { useEffect, useState } from 'react'
import Alert from '../components/Alert'
import Button from '../components/Button'
import Card from '../components/Card'
import EmptyState from '../components/EmptyState'
import ReadingFormModal from '../components/ReadingFormModal'
import SlotBadge from '../components/SlotBadge'
import Spinner from '../components/Spinner'
import { HISTORY_PAGE_SIZE, MESSAGES, SLOT_LABELS, UNIT } from '../constants/app'
import { INPUT_CLASS } from '../constants/styles'
import {
  createReading,
  deleteReading as deleteReadingRequest,
  fetchReadingHistory,
  fetchReadings,
  updateReading
} from '../lib/queries'
import { formatDisplayDate, isFutureDate, toDateInputValue } from '../utils/dates'
import { getErrorMessage } from '../utils/errors'
import type { PaginatedReadings, Reading, ReadingInput } from '../types'

export default function ReadingsPage() {
  const today = toDateInputValue()
  const [date, setDate] = useState(today)
  const [readings, setReadings] = useState<Reading[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<Reading | null>(null)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [historyPage, setHistoryPage] = useState(1)
  const [history, setHistory] = useState<PaginatedReadings | null>(null)
  const [historyLoading, setHistoryLoading] = useState(true)
  const [historyError, setHistoryError] = useState<string | null>(null)
  const dateError = isFutureDate(date) ? MESSAGES.futureDate : error

  useEffect(() => {
    if (isFutureDate(date)) {
      return
    }

    let ignore = false

    fetchReadings(date)
      .then((response) => {
        if (!ignore) {
          setReadings(response.readings)
          setError(null)
          setLoading(false)
        }
      })
      .catch((caught) => {
        if (!ignore) {
          setReadings([])
          setError(getErrorMessage(caught, MESSAGES.loadError))
          setLoading(false)
        }
      })

    return () => {
      ignore = true
    }
  }, [date])

  useEffect(() => {
    let ignore = false

    fetchReadingHistory(historyPage, HISTORY_PAGE_SIZE)
      .then((data) => {
        if (!ignore) {
          setHistory(data)
          setHistoryError(null)
          setHistoryLoading(false)
        }
      })
      .catch((caught) => {
        if (!ignore) {
          setHistoryError(getErrorMessage(caught, MESSAGES.loadError))
          setHistoryLoading(false)
        }
      })

    return () => {
      ignore = true
    }
  }, [historyPage])

  const refreshReadings = async () => {
    setLoading(true)
    setError(null)

    try {
      const response = await fetchReadings(date)
      setReadings(response.readings)
    } catch (caught) {
      setReadings([])
      setError(getErrorMessage(caught, MESSAGES.loadError))
    } finally {
      setLoading(false)
    }
  }

  const refreshHistory = async () => {
    setHistoryLoading(true)
    setHistoryError(null)

    try {
      const data = await fetchReadingHistory(historyPage, HISTORY_PAGE_SIZE)
      setHistory(data)
    } catch (caught) {
      setHistoryError(getErrorMessage(caught, MESSAGES.loadError))
    } finally {
      setHistoryLoading(false)
    }
  }

  const changeHistoryPage = (nextPage: number) => {
    setHistoryLoading(true)
    setHistoryPage(nextPage)
  }

  const handleDateChange = (nextDate: string) => {
    setDate(nextDate)
    setError(null)
    setLoading(!isFutureDate(nextDate))
  }

  const openAdd = () => {
    setEditing(null)
    setFormOpen(true)
  }

  const openEdit = (reading: Reading) => {
    setEditing(reading)
    setFormOpen(true)
  }

  const saveReading = async (input: ReadingInput) => {
    if (editing) {
      await updateReading(editing.id, input)
    } else {
      await createReading(input)
    }

    setFormOpen(false)
    setEditing(null)
    await refreshReadings()
    await refreshHistory()
  }

  const deleteReading = async (reading: Reading) => {
    if (!window.confirm(`Delete the ${SLOT_LABELS[reading.slot]} reading?`)) {
      return
    }

    setError(null)
    setDeletingId(reading.id)

    try {
      await deleteReadingRequest(reading.id)
      await refreshReadings()
      await refreshHistory()
    } catch (caught) {
      setError(getErrorMessage(caught, MESSAGES.loadError))
    } finally {
      setDeletingId(null)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">Readings</h1>
          <p className="mt-1 text-sm text-slate-500">Record up to four glucose readings per day.</p>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <div>
            <label htmlFor="selected-date" className="mb-1 block text-xs font-medium text-slate-600">
              Date
            </label>
            <input
              id="selected-date"
              type="date"
              max={today}
              value={date}
              onChange={(event) => handleDateChange(event.target.value)}
              className={`${INPUT_CLASS} sm:w-44`}
            />
          </div>
          <Button onClick={openAdd}>Add reading</Button>
        </div>
      </div>

      {dateError ? <Alert message={dateError} /> : null}

      <Card className="space-y-5">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-base font-semibold text-slate-900">
            Readings for {formatDisplayDate(date)}
          </h2>
          <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">
            {readings.length}/4
          </span>
        </div>

        {loading ? (
          <div className="flex justify-center py-12">
            <Spinner />
          </div>
        ) : readings.length === 0 ? (
          <EmptyState
            title={MESSAGES.emptyReadings}
            description="Add a reading to get started."
            action={<Button onClick={openAdd}>Add reading</Button>}
          />
        ) : (
          <div className="divide-y divide-slate-100 rounded-2xl border border-slate-200">
            {readings.map((reading) => (
              <div
                key={reading.id}
                className="flex flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex flex-wrap items-center gap-3">
                  <SlotBadge slot={reading.slot} />
                  <span className="font-semibold text-slate-900">
                    {reading.value} <span className="text-sm font-normal text-slate-500">{UNIT}</span>
                  </span>
                </div>
                <div className="flex gap-2">
                  <Button
                    type="button"
                    variant="secondary"
                    className="px-3 py-1.5 text-xs"
                    onClick={() => openEdit(reading)}
                  >
                    Edit
                  </Button>
                  <Button
                    type="button"
                    variant="danger"
                    className="px-3 py-1.5 text-xs"
                    disabled={deletingId === reading.id}
                    onClick={() => void deleteReading(reading)}
                  >
                    {deletingId === reading.id ? 'Deleting...' : 'Delete'}
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      <Card className="space-y-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h2 className="text-base font-semibold text-slate-900">Recent history</h2>
            <p className="mt-1 text-sm text-slate-500">Newest readings across all dates.</p>
          </div>
          <span className="w-fit rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">
            {history?.pagination.total ?? 0} total
          </span>
        </div>

        {historyError ? <Alert message={historyError} /> : null}

        {historyLoading ? (
          <div className="flex justify-center py-12">
            <Spinner />
          </div>
        ) : !history || history.readings.length === 0 ? (
          <EmptyState title={MESSAGES.emptyHistory} />
        ) : (
          <>
            <div className="divide-y divide-slate-100 rounded-2xl border border-slate-200">
              {history.readings.map((reading) => (
                <div
                  key={reading.id}
                  className="flex flex-col gap-2 px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="text-sm font-medium text-slate-700">
                      {formatDisplayDate(reading.date)}
                    </span>
                    <SlotBadge slot={reading.slot} />
                  </div>
                  <span className="font-semibold text-slate-900">
                    {reading.value} <span className="text-sm font-normal text-slate-500">{UNIT}</span>
                  </span>
                </div>
              ))}
            </div>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <span className="text-sm text-slate-500">
                Page {history.pagination.page} of {history.pagination.totalPages}
              </span>
              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="secondary"
                  className="px-3 py-1.5 text-xs"
                  disabled={!history.pagination.hasPrevious}
                  onClick={() => changeHistoryPage(history.pagination.page - 1)}
                >
                  Previous
                </Button>
                <Button
                  type="button"
                  variant="secondary"
                  className="px-3 py-1.5 text-xs"
                  disabled={!history.pagination.hasNext}
                  onClick={() => changeHistoryPage(history.pagination.page + 1)}
                >
                  Next
                </Button>
              </div>
            </div>
          </>
        )}
      </Card>

      {formOpen ? (
        <ReadingFormModal
          key={editing?.id ?? 'new'}
          date={date}
          reading={editing}
          onClose={() => {
            setFormOpen(false)
            setEditing(null)
          }}
          onSubmit={saveReading}
        />
      ) : null}
    </div>
  )
}
