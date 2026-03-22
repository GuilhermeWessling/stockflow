import { createContext, useContext, useState, type ReactNode } from 'react'
import { Button } from '../ui/Button'

type ConfirmOptions = { title: string; description: string; confirmLabel?: string; tone?: 'danger' | 'primary' }
const ConfirmContext = createContext<{ confirm: (options: ConfirmOptions) => Promise<boolean> } | null>(null)

export function ConfirmProvider({ children }: { children: ReactNode }) {
  const [dialog, setDialog] = useState<(ConfirmOptions & { resolve: (value: boolean) => void }) | null>(null)
  return <ConfirmContext.Provider value={{ confirm: (options) => new Promise<boolean>((resolve) => setDialog({ ...options, resolve })) }}>{children}{dialog ? <div className='fixed inset-0 z-[80] flex items-center justify-center bg-slate-950/50 p-4'><div className='w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-700 dark:bg-slate-900'><h3 className='text-lg font-semibold text-slate-900 dark:text-slate-100'>{dialog.title}</h3><p className='mt-2 text-sm text-slate-500 dark:text-slate-400'>{dialog.description}</p><div className='mt-6 flex justify-end gap-3'><Button variant='secondary' onClick={() => { dialog.resolve(false); setDialog(null) }}>Cancelar</Button><Button variant={dialog.tone === 'danger' ? 'danger' : 'primary'} onClick={() => { dialog.resolve(true); setDialog(null) }}>{dialog.confirmLabel || 'Confirmar'}</Button></div></div></div> : null}</ConfirmContext.Provider>
}

export function useConfirm() {
  const context = useContext(ConfirmContext)
  if (!context) throw new Error('useConfirm must be used within ConfirmProvider')
  return context
}
