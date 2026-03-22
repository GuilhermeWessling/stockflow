import {
  AlertTriangle,
  ArrowRightLeft,
  PackagePlus,
  Warehouse,
} from 'lucide-react'
import { useNavigate } from 'react-router-dom'

function QuickActionsCard() {
  const navigate = useNavigate()

  const actions = [
    {
      title: 'Novo produto',
      subtitle: 'Cadastrar item no estoque',
      icon: <PackagePlus size={18} />,
      onClick: () => navigate('/products/new'),
      iconClassName:
        'bg-blue-50 text-blue-700 dark:bg-blue-950/50 dark:text-blue-300',
    },
    {
      title: 'Nova movimentação',
      subtitle: 'Registrar entrada ou saída',
      icon: <ArrowRightLeft size={18} />,
      onClick: () => navigate('/movements/new'),
      iconClassName:
        'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300',
    },
    {
      title: 'Ver alertas',
      subtitle: 'Acompanhar itens críticos',
      icon: <AlertTriangle size={18} />,
      onClick: () => navigate('/alerts'),
      iconClassName:
        'bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300',
    },
    {
      title: 'Abrir estoque',
      subtitle: 'Monitorar reposição',
      icon: <Warehouse size={18} />,
      onClick: () => navigate('/stock'),
      iconClassName:
        'bg-violet-50 text-violet-700 dark:bg-violet-950/40 dark:text-violet-300',
    },
  ]

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
          Ações rápidas
        </h3>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Atalhos para acelerar a operação
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {actions.map((action) => (
          <button
            key={action.title}
            onClick={action.onClick}
            className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-left transition hover:border-slate-300 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-800 dark:hover:border-slate-700 dark:hover:bg-slate-800/80"
          >
            <div className="flex items-start gap-3">
              <div
                className={`flex h-10 w-10 items-center justify-center rounded-xl ${action.iconClassName}`}
              >
                {action.icon}
              </div>

              <div>
                <p className="font-semibold text-slate-900 dark:text-slate-100">
                  {action.title}
                </p>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                  {action.subtitle}
                </p>
              </div>
            </div>
          </button>
        ))}
      </div>
    </div>
  )
}

export default QuickActionsCard