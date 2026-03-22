import type { ReactNode } from 'react'

type AlertSummaryCardProps = {
  title: string
  value: string
  subtitle: string
  icon: ReactNode
  iconClassName?: string
}

export default function AlertSummaryCard({
  title,
  value,
  subtitle,
  icon,
  iconClassName = 'bg-blue-50 text-blue-700 dark:bg-blue-950/40 dark:text-blue-300',
}: AlertSummaryCardProps) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-colors dark:border-slate-800 dark:bg-slate-900">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
            {title}
          </p>

          <h3 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            {value}
          </h3>

          <p className="mt-2 text-sm text-slate-400 dark:text-slate-500">
            {subtitle}
          </p>
        </div>

        <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${iconClassName}`}>
          {icon}
        </div>
      </div>
    </div>
  )
}