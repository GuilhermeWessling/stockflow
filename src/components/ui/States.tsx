import type { ReactNode } from 'react'
import { PackageSearch } from 'lucide-react'
import { Card } from './Card'
import { Button } from './Button'

export function LoadingState({ message = 'Carregando...' }: { message?: string }) {
  return (
    <Card>
      <div className="flex items-center gap-3">
        <div className="h-3 w-3 animate-pulse rounded-full bg-blue-600" />
        <p className="text-sm text-slate-500 dark:text-slate-400">{message}</p>
      </div>
    </Card>
  )
}

export function EmptyState({ title, description, action }: { title: string; description: string; action?: ReactNode }) {
  return (
    <Card className="text-center">
      <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-700 dark:bg-blue-950/40 dark:text-blue-300">
        <PackageSearch size={24} />
      </div>
      <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">{title}</h3>
      <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">{description}</p>
      {action ? <div className="mt-4">{action}</div> : null}
    </Card>
  )
}

export function ErrorState({ title, description, onRetry }: { title: string; description: string; onRetry?: () => void }) {
  return (
    <Card>
      <div className="space-y-3">
        <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">{title}</h3>
        <p className="text-sm text-slate-500 dark:text-slate-400">{description}</p>
        {onRetry ? <Button onClick={onRetry}>Tentar novamente</Button> : null}
      </div>
    </Card>
  )
}
