interface StatCardProps {
  label: string
  value: number | null
  unit?: string
}

export default function StatCard({ label, value, unit }: StatCardProps) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">
      <p className="text-xs font-medium uppercase tracking-wide text-slate-500">{label}</p>
      <p className="mt-2 text-2xl font-semibold text-slate-900">
        {value ?? '—'}
        {value !== null && unit ? <span className="ml-1 text-sm font-normal text-slate-500">{unit}</span> : null}
      </p>
    </div>
  )
}
