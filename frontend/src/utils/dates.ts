const pad = (value: number): string => String(value).padStart(2, '0')

export const toDateInputValue = (date: Date = new Date()): string =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`

export const isFutureDate = (value: string): boolean => value > toDateInputValue()

export const formatDisplayDate = (value: string): string => {
  const [year, month, day] = value.split('-').map(Number)
  return new Date(year, month - 1, day).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  })
}

export const formatDateRange = (range: { from: string; to: string }): string =>
  range.from === range.to
    ? formatDisplayDate(range.from)
    : `${formatDisplayDate(range.from)} – ${formatDisplayDate(range.to)}`
