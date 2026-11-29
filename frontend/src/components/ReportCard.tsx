import Card from './Card'
import EmptyState from './EmptyState'
import SlotBadge from './SlotBadge'
import StatCard from './StatCard'
import { MESSAGES, REPORT_META, UNIT } from '../constants/app'
import { formatDateRange } from '../utils/dates'
import type { Report } from '../types'

export default function ReportCard({ report }: { report: Report }) {
  const meta = REPORT_META[report.type]
  const { summary, readings } = report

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
      ) : (
        <>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard label="Readings" value={summary.count} />
            <StatCard label="Average" value={summary.average} unit={UNIT} />
            <StatCard label="Lowest" value={summary.lowest} unit={UNIT} />
            <StatCard label="Highest" value={summary.highest} unit={UNIT} />
          </div>

          {readings && readings.length > 0 ? (
            <div className="divide-y divide-slate-100 rounded-2xl border border-slate-200">
              {readings.map((reading) => (
                <div key={reading.id} className="flex items-center justify-between gap-4 px-4 py-3">
                  <SlotBadge slot={reading.slot} />
                  <span className="font-semibold text-slate-900">
                    {reading.value} <span className="text-sm font-normal text-slate-500">{UNIT}</span>
                  </span>
                </div>
              ))}
            </div>
          ) : null}
        </>
      )}
    </Card>
  )
}
