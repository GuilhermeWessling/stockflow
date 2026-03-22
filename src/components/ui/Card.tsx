import type { ReactNode } from 'react'
import { cn } from '../../utils/classNames'

export function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={cn(
        'rounded-2xl border border-slate-200 bg-white p-6 shadow-sm shadow-slate-200/50 dark:border-slate-800 dark:bg-slate-900 dark:shadow-none',
        className,
      )}
    >
      {children}
    </div>
  )
}
