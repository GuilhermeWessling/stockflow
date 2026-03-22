type Movement = {
  id: string
  productName: string
  type: 'entry' | 'exit'
  quantity: number
  createdAt?: {
    seconds?: number
  }
}

type RecentActivityCardProps = {
  movements: Movement[]
}

function RecentActivityCard({ movements }: RecentActivityCardProps) {
  const recentMovements = movements.slice(0, 5)

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
          Atividade recente
        </h3>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Últimas movimentações registradas
        </p>
      </div>

      <div className="space-y-4">
        {recentMovements.length === 0 ? (
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Nenhuma atividade registrada ainda.
          </p>
        ) : (
          recentMovements.map((movement) => (
            <div
              key={movement.id}
              className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-800"
            >
              <div>
                <p className="font-semibold text-slate-900 dark:text-slate-100">
                  {movement.productName}
                </p>
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  {movement.type === 'entry' ? 'Entrada' : 'Saída'} de {movement.quantity} un.
                </p>
              </div>

              <span className="text-xs font-medium text-slate-400 dark:text-slate-500">
                {movement.createdAt?.seconds
                  ? new Date(movement.createdAt.seconds * 1000).toLocaleDateString('pt-BR')
                  : 'Agora'}
              </span>
            </div>
          ))
        )}
      </div>
    </div>
  )
}

export default RecentActivityCard