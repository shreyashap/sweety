import { useState } from 'react'
import type { FormEvent } from 'react'
import Alert from './Alert'
import Button from './Button'
import Field from './Field'
import { MESSAGES, SLOTS, SLOT_LABELS, UNIT } from '../constants/app'
import { INPUT_CLASS } from '../constants/styles'
import { toDateInputValue } from '../utils/dates'
import { getErrorMessage } from '../utils/errors'
import { validateReadingInput } from '../utils/validation'
import type { Reading, ReadingInput, Slot } from '../types'

interface ReadingFormModalProps {
  date: string
  reading?: Reading | null
  onClose: () => void
  onSubmit: (input: ReadingInput) => Promise<void>
}

export default function ReadingFormModal({ date, reading, onClose, onSubmit }: ReadingFormModalProps) {
  const [selectedDate, setSelectedDate] = useState(reading?.date ?? date)
  const [slot, setSlot] = useState<Slot>(reading?.slot ?? SLOTS[0])
  const [value, setValue] = useState(reading ? String(reading.value) : '')
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const today = toDateInputValue()

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError(null)

    const validationError = validateReadingInput(value, selectedDate)

    if (validationError) {
      setError(validationError)
      return
    }

    setSubmitting(true)

    try {
      await onSubmit({ date: selectedDate, slot, value: Number(value) })
    } catch (caught) {
      setError(getErrorMessage(caught, MESSAGES.saveError))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 px-4 py-8"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose()
        }
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="reading-modal-title"
        className="w-full max-w-lg rounded-3xl border border-slate-200 bg-white p-6 shadow-xl sm:p-8"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 id="reading-modal-title" className="text-xl font-semibold text-slate-900">
              {reading ? 'Edit reading' : 'Add reading'}
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              {reading ? 'Update the details for this reading.' : 'Record a new glucose reading.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="rounded-lg px-2 py-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-5">
          {error ? <Alert message={error} /> : null}
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Date" htmlFor="reading-date">
              <input
                id="reading-date"
                type="date"
                max={today}
                value={selectedDate}
                onChange={(event) => setSelectedDate(event.target.value)}
                className={INPUT_CLASS}
              />
            </Field>
            <Field label={`Value (${UNIT})`} htmlFor="reading-value">
              <input
                id="reading-value"
                type="number"
                inputMode="numeric"
                min="40"
                max="600"
                value={value}
                onChange={(event) => setValue(event.target.value)}
                className={INPUT_CLASS}
                placeholder="e.g. 110"
                autoFocus
              />
            </Field>
          </div>
          <Field label="Slot" htmlFor="reading-slot">
            <select
              id="reading-slot"
              value={slot}
              onChange={(event) => setSlot(event.target.value as Slot)}
              className={INPUT_CLASS}
            >
              {SLOTS.map((item) => (
                <option key={item} value={item}>
                  {SLOT_LABELS[item]}
                </option>
              ))}
            </select>
          </Field>
          <div className="flex justify-end gap-3 pt-2">
            <Button type="button" variant="secondary" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={submitting}>
              {submitting ? 'Saving...' : reading ? 'Save changes' : 'Add reading'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}
