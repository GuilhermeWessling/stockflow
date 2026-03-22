import type { ReactNode } from 'react'
import { Card } from './Card'

export function MetricCard({
  title,
  value,
  subtitle,
  icon,
  tone = 'blue',
}: {
  title: string
  value: string
  subtitle?: string
  icon?: ReactNode
  tone?: 'blue' | 'emerald' | 'amber' | 'rose' | 'violet'
}) {
  const toneClass = {
    blue: 'bg-blue-50 text-blue-700 dark:bg-blue-950/40 dark:text-blue-300',
    emerald: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-300',
    amber: 'bg-amber-50 text-amber-700 dark:bg-amber-950/30 dark:text-amber-300',
    rose: 'bg-rose-50 text-rose-700 dark:bg-rose-950/30 dark:text-rose-300',
    violet: 'bg-violet-50 text-violet-700 dark:bg-violet-950/30 dark:text-violet-300',
  }[tone]

  return (
    <Card className="p-5">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{title}</p>
          <h3 className="mt-2 text-3xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">{value}</h3>
          {subtitle ? <p className="mt-2 text-sm text-slate-400 dark:text-slate-500">{subtitle}</p> : null}
        </div>
        {icon ? <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${toneClass}`}>{icon}</div> : null}
      </div>
    </Card>
  )
}
