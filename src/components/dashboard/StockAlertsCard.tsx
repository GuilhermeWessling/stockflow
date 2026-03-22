type Product = {
  id: string
  name: string
  stock: number
  status: 'in_stock' | 'low_stock' | 'out_of_stock'
}

type StockAlertsCardProps = {
  products: Product[]
}

function getStatusColor(status: string) {
  if (status === 'out_of_stock') {
    return 'text-rose-700 bg-rose-50 dark:text-rose-300 dark:bg-rose-950/40'
  }

  if (status === 'low_stock') {
    return 'text-amber-700 bg-amber-50 dark:text-amber-300 dark:bg-amber-950/40'
  }

  return 'text-emerald-700 bg-emerald-50 dark:text-emerald-300 dark:bg-emerald-950/40'
}

function getStatusLabel(status: string) {
  if (status === 'out_of_stock') return 'Sem estoque'
  if (status === 'low_stock') return 'Estoque baixo'
  return 'Estável'
}

function StockAlertsCard({ products }: StockAlertsCardProps) {
  const alerts = products
    .filter((item) => item.status === 'low_stock' || item.status === 'out_of_stock')
    .sort((a, b) => a.stock - b.stock)
    .slice(0, 5)

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
          Alertas de estoque
        </h3>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Itens que exigem atenção operacional
        </p>
      </div>

      <div className="space-y-4">
        {alerts.length === 0 ? (
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Nenhum alerta crítico no momento.
          </p>
        ) : (
          alerts.map((alert) => (
            <div
              key={alert.id}
              className="rounded-xl border border-slate-100 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-800"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-semibold text-slate-900 dark:text-slate-100">
                    {alert.name}
                  </p>
                  <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                    Estoque atual: {alert.stock}
                  </p>
                </div>

                <span
                  className={`rounded-full px-3 py-1 text-xs font-semibold ${getStatusColor(
                    alert.status,
                  )}`}
                >
                  {getStatusLabel(alert.status)}
                </span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}

export default StockAlertsCard