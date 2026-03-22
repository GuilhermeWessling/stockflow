type Movement = {
  id: string
  type: 'entry' | 'exit'
  quantity: number
  createdAt?: {
    seconds?: number
  }
}

type SalesChartProps = {
  movements: Movement[]
}

function SalesChart({ movements }: SalesChartProps) {
  const periods = getLast7Days()
  const chartData = periods.map((period) => {
    const dayMovements = movements.filter((movement) => {
      const seconds = movement.createdAt?.seconds
      if (!seconds) return false

      const date = new Date(seconds * 1000)
      return (
        date.getFullYear() === period.date.getFullYear() &&
        date.getMonth() === period.date.getMonth() &&
        date.getDate() === period.date.getDate()
      )
    })

    const entries = dayMovements
      .filter((movement) => movement.type === 'entry')
      .reduce((acc, movement) => acc + Number(movement.quantity || 0), 0)

    const exits = dayMovements
      .filter((movement) => movement.type === 'exit')
      .reduce((acc, movement) => acc + Number(movement.quantity || 0), 0)

    return {
      label: period.label,
      entries,
      exits,
      total: entries + exits,
    }
  })

  const maxValue = Math.max(...chartData.map((item) => item.total), 1)

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
            Movimentações recentes
          </h3>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Entradas e saídas dos últimos 7 dias
          </p>
        </div>

        <div className="flex items-center gap-4 text-xs font-medium">
          <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400">
            <span className="h-3 w-3 rounded-full bg-emerald-500" />
            Entradas
          </div>
          <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400">
            <span className="h-3 w-3 rounded-full bg-rose-500" />
            Saídas
          </div>
        </div>
      </div>

      <div className="rounded-2xl bg-slate-50 p-4 dark:bg-slate-800/70">
        <div className="flex h-72 items-end gap-4">
          {chartData.map((item) => {
            const entriesHeight = (item.entries / maxValue) * 100
            const exitsHeight = (item.exits / maxValue) * 100

            return (
              <div
                key={item.label}
                className="flex h-full flex-1 flex-col items-center justify-end"
              >
                <div className="mb-2 text-[11px] font-medium text-slate-400 dark:text-slate-500">
                  {item.total}
                </div>

                <div className="flex h-full w-full max-w-14 items-end justify-center gap-1">
                  <div
                    className="w-5 rounded-t-lg bg-emerald-500"
                    style={{ height: `${Math.max(entriesHeight, item.entries > 0 ? 8 : 0)}%` }}
                    title={`Entradas: ${item.entries}`}
                  />
                  <div
                    className="w-5 rounded-t-lg bg-rose-500"
                    style={{ height: `${Math.max(exitsHeight, item.exits > 0 ? 8 : 0)}%` }}
                    title={`Saídas: ${item.exits}`}
                  />
                </div>

                <span className="mt-3 text-xs font-medium text-slate-400 dark:text-slate-500">
                  {item.label}
                </span>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

function getLast7Days() {
  const formatter = new Intl.DateTimeFormat('pt-BR', { weekday: 'short' })
  const days = []

  for (let i = 6; i >= 0; i -= 1) {
    const date = new Date()
    date.setHours(0, 0, 0, 0)
    date.setDate(date.getDate() - i)

    const rawLabel = formatter.format(date)
    const label = rawLabel.charAt(0).toUpperCase() + rawLabel.slice(1, 3)

    days.push({ date, label })
  }

  return days
}

export default SalesChart