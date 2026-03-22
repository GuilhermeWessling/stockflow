import type { ReactNode } from 'react'

type StatCardProps = {
  title: string
  value: string
  subtitle: string
  icon?: ReactNode
}

function StatCard({ title, value, subtitle, icon }: StatCardProps) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition dark:border-slate-800 dark:bg-slate-900">
      <div className="mb-4 flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
            {title}
          </p>
          <h3 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            {value}
          </h3>
        </div>

        {icon ? (
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-700 dark:bg-blue-950/50 dark:text-blue-300">
            {icon}
          </div>
        ) : null}
      </div>

      <p className="text-sm text-slate-400 dark:text-slate-500">{subtitle}</p>
    </div>
  )
}

export default StatCard