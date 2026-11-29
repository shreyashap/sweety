import { MESSAGES } from '../constants/app'
import { isFutureDate } from './dates'

export const validateReadingInput = (value: string, date: string): string | null => {
  if (!value.trim()) {
    return MESSAGES.valueRequired
  }

  const number = Number(value)

  if (!Number.isInteger(number) || number < 40 || number > 600) {
    return MESSAGES.invalidValue
  }

  if (isFutureDate(date)) {
    return MESSAGES.futureDate
  }

  return null
}
