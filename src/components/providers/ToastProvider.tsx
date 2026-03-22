import { CheckCircle2, CircleAlert, Info, X } from 'lucide-react'
import { createContext, useContext, useMemo, useState, type ReactNode } from 'react'

type ToastKind = 'success' | 'error' | 'info'
type Toast = { id: number; title: string; description?: string; kind: ToastKind }

const ToastContext = createContext<{ showToast: (toast: Omit<Toast, 'id'>) => void } | null>(null)

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([])
  const value = useMemo(() => ({ showToast: (toast: Omit<Toast, 'id'>) => {
    const id = Date.now() + Math.random()
    setToasts((prev) => [...prev, { ...toast, id }])
    window.setTimeout(() => setToasts((prev) => prev.filter((item) => item.id !== id)), 3500)
  } }), [])
  return <ToastContext.Provider value={value}>{children}<div className='pointer-events-none fixed right-4 top-4 z-[70] space-y-3'>{toasts.map((toast) => <div key={toast.id} className='pointer-events-auto flex min-w-[300px] items-start gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xl dark:border-slate-700 dark:bg-slate-900'>{toast.kind === 'success' ? <CheckCircle2 className='mt-0.5 text-emerald-600' size={18} /> : toast.kind === 'error' ? <CircleAlert className='mt-0.5 text-rose-600' size={18} /> : <Info className='mt-0.5 text-blue-600' size={18} />}<div className='flex-1'><p className='text-sm font-semibold text-slate-900 dark:text-slate-100'>{toast.title}</p>{toast.description ? <p className='mt-1 text-sm text-slate-500 dark:text-slate-400'>{toast.description}</p> : null}</div><button onClick={() => setToasts((prev) => prev.filter((item) => item.id !== toast.id))}><X size={16} /></button></div>)}</div></ToastContext.Provider>
}

export function useToast() {
  const context = useContext(ToastContext)
  if (!context) throw new Error('useToast must be used within ToastProvider')
  return context
}
