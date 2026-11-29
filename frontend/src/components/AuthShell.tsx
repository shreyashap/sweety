import type { ReactNode } from 'react'
import Card from './Card'

interface AuthShellProps {
  title: string
  subtitle: string
  children: ReactNode
  footer: ReactNode
}

export default function AuthShell({ title, subtitle, children, footer }: AuthShellProps) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-10">
      <div className="grid w-full max-w-5xl overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm lg:grid-cols-2">
        <div className="hidden bg-brand-700 p-10 text-white lg:flex lg:flex-col lg:justify-between">
          <div className="flex items-center gap-3">
            <span className="grid h-11 w-11 place-items-center rounded-xl bg-white/15 text-xl font-bold">
              S
            </span>
            <span className="text-lg font-semibold">Sweety</span>
          </div>
          <div className="space-y-4">
            <h2 className="text-3xl font-semibold leading-tight">
              A calmer way to track your glucose.
            </h2>
            <p className="text-sm leading-6 text-brand-100">
              Record up to four readings a day and see clear daily and monthly reports.
            </p>
          </div>
          <p className="text-xs text-brand-100">Simple, private, and made for everyday use.</p>
        </div>

        <div className="p-6 sm:p-10">
          <Card className="border-0 p-0 shadow-none">
            <div className="space-y-6">
              <div>
                <h1 className="text-2xl font-semibold text-slate-900">{title}</h1>
                <p className="mt-2 text-sm text-slate-500">{subtitle}</p>
              </div>
              {children}
              <div className="text-sm text-slate-600">{footer}</div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  )
}
