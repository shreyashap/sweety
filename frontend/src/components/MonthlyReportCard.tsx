import Card from './Card'
import EmptyState from './EmptyState'
import StatCard from './StatCard'
import { CHART, MESSAGES, REPORT_META, UNIT } from '../constants/app'
import { formatDateRange, formatDisplayDate } from '../utils/dates'
import type { Report } from '../types'

interface ChartPoint {
  date: string
  value: number
}

const dailyAverages = (readings: Report['readings']): ChartPoint[] => {
  const grouped = new Map<string, { total: number; count: number }>()

  for (const reading of readings ?? []) {
    const entry = grouped.get(reading.date) ?? { total: 0, count: 0 }
    entry.total += reading.value
    entry.count += 1
    grouped.set(reading.date, entry)
  }

  return [...grouped.entries()]
    .map(([date, { total, count }]) => ({
      date,
      value: Math.round((total / count) * 10) / 10
    }))
    .sort((a, b) => a.date.localeCompare(b.date))
}

export default function MonthlyReportCard({ report }: { report: Report }) {
  const meta = REPORT_META[report.type]
  const { summary } = report
  const points = dailyAverages(report.readings)
  const hasChart = points.length > 0
  const values = points.map((point) => point.value)
  const rawMin = hasChart ? Math.min(...values) : 0
  const rawMax = hasChart ? Math.max(...values) : 0
  const min = Math.floor((rawMin - 10) / 10) * 10
  const max = Math.max(Math.ceil((rawMax + 10) / 10) * 10, min + 20)
  const plotWidth = CHART.width - CHART.padding.left - CHART.padding.right
  const plotHeight = CHART.height - CHART.padding.top - CHART.padding.bottom
  const baseline = CHART.height - CHART.padding.bottom
  const xForIndex = (index: number) =>
    CHART.padding.left +
    (points.length === 1 ? plotWidth / 2 : (index * plotWidth) / (points.length - 1))
  const yForValue = (value: number) =>
    CHART.padding.top + ((max - value) / (max - min)) * plotHeight
  const line = points
    .map(
      (point, index) =>
        `${index === 0 ? 'M' : 'L'} ${xForIndex(index).toFixed(1)} ${yForValue(point.value).toFixed(1)}`
    )
    .join(' ')
  const area = `${line} L ${xForIndex(points.length - 1).toFixed(1)} ${baseline} L ${xForIndex(0).toFixed(1)} ${baseline} Z`
  const gridValues = [max, Math.round((max + min) / 2), min]
  const labelStep = Math.max(1, Math.ceil(points.length / CHART.maxLabels))

  return (
    <Card className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">{meta.title}</h2>
          <p className="mt-1 text-sm text-slate-500">{meta.description}</p>
        </div>
        <span className="w-fit rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700">
          {formatDateRange(report.range)}
        </span>
      </div>

      {summary.count === 0 ? (
        <EmptyState title={report.message ?? MESSAGES.emptyReport} description="Try another date." />
      ) : !hasChart ? (
        <EmptyState title={MESSAGES.chartUnavailable} description="Refresh the page to try again." />
      ) : (
        <>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard label="Readings" value={summary.count} />
            <StatCard label="Average" value={summary.average} unit={UNIT} />
            <StatCard label="Lowest" value={summary.lowest} unit={UNIT} />
            <StatCard label="Highest" value={summary.highest} unit={UNIT} />
          </div>

          <div className="space-y-2">
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
              <svg
                viewBox={`0 0 ${CHART.width} ${CHART.height}`}
                className="h-64 w-full"
                role="img"
                aria-label="Daily average glucose readings for the selected month"
              >
                {gridValues.map((value) => (
                  <g key={value}>
                    <line
                      x1={CHART.padding.left}
                      x2={CHART.width - CHART.padding.right}
                      y1={yForValue(value)}
                      y2={yForValue(value)}
                      stroke={CHART.colors.grid}
                      strokeDasharray="4 4"
                    />
                    <text
                      x={CHART.padding.left - 10}
                      y={yForValue(value)}
                      textAnchor="end"
                      dominantBaseline="middle"
                      className="fill-slate-500 text-[10px]"
                    >
                      {value}
                    </text>
                  </g>
                ))}

                <path d={area} fill={CHART.colors.area} />
                <path
                  d={line}
                  fill="none"
                  strokeWidth={3}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  stroke="currentColor"
                  className="text-brand-600"
                />

                {points.map((point, index) => (
                  <circle
                    key={point.date}
                    cx={xForIndex(index)}
                    cy={yForValue(point.value)}
                    r={4}
                    fill="currentColor"
                    className="text-brand-700"
                  >
                    <title>{`${formatDisplayDate(point.date)}: ${point.value} ${UNIT} average`}</title>
                  </circle>
                ))}

                {points.map((point, index) =>
                  index % labelStep === 0 || index === points.length - 1 ? (
                    <text
                      key={point.date}
                      x={xForIndex(index)}
                      y={CHART.height - 12}
                      textAnchor="middle"
                      className="fill-slate-500 text-[10px]"
                    >
                      {point.date.slice(8)}
                    </text>
                  ) : null
                )}
              </svg>
            </div>
            <p className="text-xs text-slate-500">Daily average by date ({UNIT}).</p>
          </div>
        </>
      )}
    </Card>
  )
}
