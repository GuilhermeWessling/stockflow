import {
  ArrowDownCircle,
  ArrowUpCircle,
  ArrowRightLeft,
  Filter,
  Plus,
} from 'lucide-react'
import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useI18n } from '../components/providers/I18nProvider'
import { useAuthUser } from '../hooks/useAuthUser'
import { useUserMovements } from '../hooks/useUserMovements'
import type { MovementType, StockMovement } from '../types/movement'

const pageCopy = {
  pt: {
    title: 'Movimentações',
    description: 'Histórico completo de entradas e saídas do estoque',
    newMovement: 'Nova Movimentação',
    movementType: 'Tipo de Movimentação',
    startDate: 'Data Inicial',
    endDate: 'Data Final',
    filter: 'Filtrar',
    allTypes: 'Todos os tipos',
    entry: 'Entrada',
    exit: 'Saída',
    adjustment: 'Ajuste',
    entries: 'Entradas',
    exits: 'Saídas',
    adjustments: 'Ajustes',
    balance: 'Saldo',
    tableDate: 'Data/Hora',
    tableType: 'Tipo',
    tableProduct: 'Produto',
    tableQuantity: 'Quantidade',
    tableResponsible: 'Responsável',
    tableNotes: 'Observações',
    noResponsible: 'Sistema',
    noNotes: '-',
    units: 'un.',
    empty: 'Nenhuma movimentação encontrada.',
    showing: 'Mostrando',
    of: 'de',
    movements: 'movimentações',
    previous: 'Anterior',
    next: 'Próxima',
    typeEntry: 'Entrada',
    typeExit: 'Saída',
    typeAdjustment: 'Ajuste',
  },
  en: {
    title: 'Movements',
    description: 'Complete history of stock entries and exits',
    newMovement: 'New Movement',
    movementType: 'Movement Type',
    startDate: 'Start Date',
    endDate: 'End Date',
    filter: 'Filter',
    allTypes: 'All types',
    entry: 'Entry',
    exit: 'Exit',
    adjustment: 'Adjustment',
    entries: 'Entries',
    exits: 'Exits',
    adjustments: 'Adjustments',
    balance: 'Balance',
    tableDate: 'Date/Time',
    tableType: 'Type',
    tableProduct: 'Product',
    tableQuantity: 'Quantity',
    tableResponsible: 'Responsible',
    tableNotes: 'Notes',
    noResponsible: 'System',
    noNotes: '-',
    units: 'units',
    empty: 'No movements found.',
    showing: 'Showing',
    of: 'of',
    movements: 'movements',
    previous: 'Previous',
    next: 'Next',
    typeEntry: 'Entry',
    typeExit: 'Exit',
    typeAdjustment: 'Adjustment',
  },
  fr: {
    title: 'Mouvements',
    description: 'Historique complet des entrées et sorties de stock',
    newMovement: 'Nouveau Mouvement',
    movementType: 'Type de Mouvement',
    startDate: 'Date Initiale',
    endDate: 'Date Finale',
    filter: 'Filtrer',
    allTypes: 'Tous les types',
    entry: 'Entrée',
    exit: 'Sortie',
    adjustment: 'Ajustement',
    entries: 'Entrées',
    exits: 'Sorties',
    adjustments: 'Ajustements',
    balance: 'Solde',
    tableDate: 'Date/Heure',
    tableType: 'Type',
    tableProduct: 'Produit',
    tableQuantity: 'Quantité',
    tableResponsible: 'Responsable',
    tableNotes: 'Observations',
    noResponsible: 'Système',
    noNotes: '-',
    units: 'u.',
    empty: 'Aucun mouvement trouvé.',
    showing: 'Affichage de',
    of: 'sur',
    movements: 'mouvements',
    previous: 'Précédent',
    next: 'Suivante',
    typeEntry: 'Entrée',
    typeExit: 'Sortie',
    typeAdjustment: 'Ajustement',
  },
  es: {
    title: 'Movimientos',
    description: 'Historial completo de entradas y salidas del inventario',
    newMovement: 'Nueva Movimentación',
    movementType: 'Tipo de Movimiento',
    startDate: 'Fecha Inicial',
    endDate: 'Fecha Final',
    filter: 'Filtrar',
    allTypes: 'Todos los tipos',
    entry: 'Entrada',
    exit: 'Salida',
    adjustment: 'Ajuste',
    entries: 'Entradas',
    exits: 'Salidas',
    adjustments: 'Ajustes',
    balance: 'Saldo',
    tableDate: 'Fecha/Hora',
    tableType: 'Tipo',
    tableProduct: 'Producto',
    tableQuantity: 'Cantidad',
    tableResponsible: 'Responsable',
    tableNotes: 'Observaciones',
    noResponsible: 'Sistema',
    noNotes: '-',
    units: 'un.',
    empty: 'No se encontraron movimientos.',
    showing: 'Mostrando',
    of: 'de',
    movements: 'movimientos',
    previous: 'Anterior',
    next: 'Siguiente',
    typeEntry: 'Entrada',
    typeExit: 'Salida',
    typeAdjustment: 'Ajuste',
  },
} as const

const ITEMS_PER_PAGE = 8

function getDateObject(value?: string | { seconds?: number } | null) {
  if (!value) return null

  if (typeof value === 'string') {
    const parsed = new Date(value)
    return Number.isNaN(parsed.getTime()) ? null : parsed
  }

  if (typeof value.seconds === 'number') {
    return new Date(value.seconds * 1000)
  }

  return null
}

function formatDateTime(locale: 'pt' | 'en' | 'fr' | 'es', movement: StockMovement) {
  const date = getDateObject(movement.createdAt)
  if (!date) return { date: '-', time: '-' }

  const localeMap = {
    pt: 'pt-BR',
    en: 'en-US',
    fr: 'fr-FR',
    es: 'es-ES',
  } as const

  return {
    date: new Intl.DateTimeFormat(localeMap[locale]).format(date),
    time: new Intl.DateTimeFormat(localeMap[locale], {
      hour: '2-digit',
      minute: '2-digit',
    }).format(date),
  }
}

function getTypeLabel(
  locale: 'pt' | 'en' | 'fr' | 'es',
  type: MovementType,
  copy: (typeof pageCopy)['pt'],
) {
  if (type === 'entry') return copy.typeEntry
  if (type === 'exit') return copy.typeExit
  return copy.typeAdjustment
}

function getBadgeStyles(type: MovementType) {
  if (type === 'entry') {
    return {
      icon: ArrowDownCircle,
      wrapper:
        'bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-950/30 dark:text-emerald-300 dark:border-emerald-900/60',
      value: 'text-emerald-600 dark:text-emerald-400',
    }
  }

  if (type === 'exit') {
    return {
      icon: ArrowUpCircle,
      wrapper:
        'bg-blue-50 text-blue-700 border border-blue-200 dark:bg-blue-950/30 dark:text-blue-300 dark:border-blue-900/60',
      value: 'text-blue-600 dark:text-blue-400',
    }
  }

  return {
    icon: ArrowRightLeft,
    wrapper:
      'bg-amber-50 text-amber-700 border border-amber-200 dark:bg-amber-950/30 dark:text-amber-300 dark:border-amber-900/60',
    value: 'text-slate-700 dark:text-slate-300',
  }
}

export default function Movements() {
  const navigate = useNavigate()
  const { user } = useAuthUser()
  const { movements, loading } = useUserMovements(user?.uid)
  const { locale } = useI18n()
  const copy = pageCopy[locale]

  const [selectedType, setSelectedType] = useState('')
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [page, setPage] = useState(1)

  const filteredMovements = useMemo(() => {
    const start = startDate ? new Date(`${startDate}T00:00:00`) : null
    const end = endDate ? new Date(`${endDate}T23:59:59`) : null

    return movements.filter((movement) => {
      const movementDate = getDateObject(movement.createdAt)

      const matchesType = !selectedType || movement.type === selectedType
      const matchesStart = !start || (movementDate ? movementDate >= start : false)
      const matchesEnd = !end || (movementDate ? movementDate <= end : false)

      return matchesType && matchesStart && matchesEnd
    })
  }, [movements, selectedType, startDate, endDate])

  const entriesCount = filteredMovements.filter((item) => item.type === 'entry').length
  const exitsCount = filteredMovements.filter((item) => item.type === 'exit').length
  const adjustmentsCount = filteredMovements.filter(
    (item) => item.type === 'adjustment',
  ).length

  const balance = filteredMovements.reduce((acc, item) => {
    if (item.type === 'entry') return acc + Number(item.quantity || 0)
    if (item.type === 'exit') return acc - Number(item.quantity || 0)

    const current = Number(item.resultingStock ?? 0)
    const previous = Number(item.previousStock ?? 0)
    return acc + (current - previous)
  }, 0)

  const totalPages = Math.max(1, Math.ceil(filteredMovements.length / ITEMS_PER_PAGE))
  const currentPage = Math.min(page, totalPages)

  const paginatedMovements = useMemo(() => {
    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE
    return filteredMovements.slice(startIndex, startIndex + ITEMS_PER_PAGE)
  }, [filteredMovements, currentPage])

  const visibleStart =
    filteredMovements.length === 0 ? 0 : (currentPage - 1) * ITEMS_PER_PAGE + 1
  const visibleEnd = Math.min(currentPage * ITEMS_PER_PAGE, filteredMovements.length)

  function handleFilter() {
    setPage(1)
  }

  if (loading) {
    return (
      <div className="rounded-[28px] border border-slate-200 bg-white p-6 text-sm text-slate-500 shadow-sm dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
        Carregando movimentações...
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <section className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
              {copy.title}
            </h1>
            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
              {copy.description}
            </p>
          </div>

          <button
            type="button"
            onClick={() => navigate('/movements/new')}
            className="inline-flex h-12 items-center gap-2 rounded-2xl bg-blue-600 px-5 text-sm font-semibold text-white transition hover:bg-blue-700"
          >
            <Plus size={18} />
            {copy.newMovement}
          </button>
        </div>

        <div className="mt-6 rounded-[24px] border border-slate-200 p-4 dark:border-slate-800">
          <div className="grid gap-4 xl:grid-cols-[1fr_1fr_1fr_0.95fr]">
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700 dark:text-slate-300">
                {copy.movementType}
              </label>
              <select
                value={selectedType}
                onChange={(e) => setSelectedType(e.target.value)}
                className="h-12 w-full rounded-2xl border border-slate-200 bg-white px-4 text-sm text-slate-700 outline-none transition focus:border-blue-400 focus:ring-4 focus:ring-blue-100 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200 dark:focus:border-blue-600 dark:focus:ring-blue-950/40"
              >
                <option value="">{copy.allTypes}</option>
                <option value="entry">{copy.entry}</option>
                <option value="exit">{copy.exit}</option>
                <option value="adjustment">{copy.adjustment}</option>
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700 dark:text-slate-300">
                {copy.startDate}
              </label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="h-12 w-full rounded-2xl border border-slate-200 bg-white px-4 text-sm text-slate-700 outline-none transition focus:border-blue-400 focus:ring-4 focus:ring-blue-100 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200 dark:focus:border-blue-600 dark:focus:ring-blue-950/40"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700 dark:text-slate-300">
                {copy.endDate}
              </label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="h-12 w-full rounded-2xl border border-slate-200 bg-white px-4 text-sm text-slate-700 outline-none transition focus:border-blue-400 focus:ring-4 focus:ring-blue-100 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200 dark:focus:border-blue-600 dark:focus:ring-blue-950/40"
              />
            </div>

            <div className="flex items-end">
              <button
                type="button"
                onClick={handleFilter}
                className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-slate-100 px-4 text-sm font-semibold text-slate-700 transition hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
              >
                <Filter size={16} />
                {copy.filter}
              </button>
            </div>
          </div>
        </div>

        <div className="mt-6 grid gap-4 xl:grid-cols-4">
          <MovementSummaryCard
            title={copy.entries}
            value={entriesCount}
            tone="entry"
            icon={<ArrowDownCircle size={18} />}
          />
          <MovementSummaryCard
            title={copy.exits}
            value={exitsCount}
            tone="exit"
            icon={<ArrowUpCircle size={18} />}
          />
          <MovementSummaryCard
            title={copy.adjustments}
            value={adjustmentsCount}
            tone="adjustment"
            icon={<ArrowRightLeft size={18} />}
          />
          <MovementSummaryCard
            title={copy.balance}
            value={balance}
            tone="balance"
            icon={<ArrowRightLeft size={18} />}
            signed
          />
        </div>

        <div className="mt-6 overflow-hidden rounded-[24px] border border-slate-200 dark:border-slate-800">
          <div className="overflow-x-auto">
            <table className="min-w-[1100px] w-full">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/90 dark:border-slate-800 dark:bg-slate-950/80">
                  <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400">
                    {copy.tableDate}
                  </th>
                  <th className="px-4 py-4 text-left text-xs font-semibold uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400">
                    {copy.tableType}
                  </th>
                  <th className="px-4 py-4 text-left text-xs font-semibold uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400">
                    {copy.tableProduct}
                  </th>
                  <th className="px-4 py-4 text-left text-xs font-semibold uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400">
                    {copy.tableQuantity}
                  </th>
                  <th className="px-4 py-4 text-left text-xs font-semibold uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400">
                    {copy.tableResponsible}
                  </th>
                  <th className="px-4 py-4 text-left text-xs font-semibold uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400">
                    {copy.tableNotes}
                  </th>
                </tr>
              </thead>

              <tbody>
                {paginatedMovements.length === 0 ? (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-6 py-8 text-center text-sm text-slate-500 dark:text-slate-400"
                    >
                      {copy.empty}
                    </td>
                  </tr>
                ) : (
                  paginatedMovements.map((movement) => {
                    const badge = getBadgeStyles(movement.type)
                    const BadgeIcon = badge.icon
                    const formatted = formatDateTime(locale, movement)

                    return (
                      <tr
                        key={movement.id}
                        className="border-b border-slate-200 bg-white transition-colors hover:bg-slate-50/70 dark:border-slate-800 dark:bg-slate-900 dark:hover:bg-slate-800/40"
                      >
                        <td className="px-6 py-4 align-middle">
                          <p className="text-[15px] font-semibold text-slate-900 dark:text-slate-100">
                            {formatted.date}
                          </p>
                          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                            {formatted.time}
                          </p>
                        </td>

                        <td className="px-4 py-4 align-middle">
                          <div className="inline-flex items-center gap-2">
                            <span className="text-slate-500 dark:text-slate-400">
                              <BadgeIcon size={16} />
                            </span>
                            <span
                              className={`inline-flex items-center rounded-xl px-3 py-1 text-xs font-semibold ${badge.wrapper}`}
                            >
                              {getTypeLabel(locale, movement.type, copy)}
                            </span>
                          </div>
                        </td>

                        <td className="px-4 py-4 align-middle text-[15px] font-semibold text-slate-900 dark:text-slate-100">
                          {movement.productName}
                        </td>

                        <td
                          className={`px-4 py-4 align-middle text-[15px] font-semibold ${badge.value}`}
                        >
                          {movement.type === 'entry'
                            ? `+${movement.quantity} ${copy.units}`
                            : movement.type === 'exit'
                              ? `-${movement.quantity} ${copy.units}`
                              : `${movement.resultingStock !== undefined && movement.previousStock !== undefined
                                  ? movement.resultingStock - movement.previousStock > 0
                                    ? `+${movement.resultingStock - movement.previousStock}`
                                    : `${movement.resultingStock - movement.previousStock}`
                                  : movement.quantity
                                } ${copy.units}`}
                        </td>

                        <td className="px-4 py-4 align-middle text-[15px] text-slate-700 dark:text-slate-300">
                          {movement.responsible || copy.noResponsible}
                        </td>

                        <td className="px-4 py-4 align-middle text-[15px] text-slate-500 dark:text-slate-400">
                          {movement.notes?.trim() || copy.noNotes}
                        </td>
                      </tr>
                    )
                  })
                )}
              </tbody>
            </table>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 px-6 py-4 dark:border-slate-800">
            <p className="text-sm text-slate-500 dark:text-slate-400">
              {copy.showing} {visibleStart}-{visibleEnd} {copy.of} {filteredMovements.length}{' '}
              {copy.movements}
            </p>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setPage((prev) => Math.max(prev - 1, 1))}
                disabled={currentPage === 1}
                className="inline-flex h-11 items-center rounded-2xl border border-slate-200 px-4 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                {copy.previous}
              </button>

              <span className="inline-flex h-11 min-w-[44px] items-center justify-center rounded-2xl bg-blue-600 px-4 text-sm font-semibold text-white">
                {currentPage}
              </span>

              <button
                type="button"
                onClick={() =>
                  setPage((prev) => Math.min(prev + 1, totalPages))
                }
                disabled={currentPage >= totalPages}
                className="inline-flex h-11 items-center rounded-2xl border border-slate-200 px-4 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                {copy.next}
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}

function MovementSummaryCard({
  title,
  value,
  tone,
  icon,
  signed = false,
}: {
  title: string
  value: number
  tone: 'entry' | 'exit' | 'adjustment' | 'balance'
  icon: React.ReactNode
  signed?: boolean
}) {
  const toneMap = {
    entry: {
      iconBg: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/30 dark:text-emerald-400',
      value: 'text-slate-900 dark:text-slate-100',
    },
    exit: {
      iconBg: 'bg-blue-50 text-blue-600 dark:bg-blue-950/30 dark:text-blue-400',
      value: 'text-slate-900 dark:text-slate-100',
    },
    adjustment: {
      iconBg: 'bg-amber-50 text-amber-600 dark:bg-amber-950/30 dark:text-amber-400',
      value: 'text-slate-900 dark:text-slate-100',
    },
    balance: {
      iconBg: 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300',
      value:
        value >= 0
          ? 'text-emerald-600 dark:text-emerald-400'
          : 'text-rose-600 dark:text-rose-400',
    },
  } as const

  return (
    <div className="rounded-[24px] border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="flex items-center gap-4">
        <div
          className={`flex h-11 w-11 items-center justify-center rounded-2xl ${toneMap[tone].iconBg}`}
        >
          {icon}
        </div>

        <div>
          <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
            {title}
          </p>
          <p className={`mt-1 text-4xl font-bold tracking-tight ${toneMap[tone].value}`}>
            {signed && value > 0 ? `+${value}` : value}
          </p>
        </div>
      </div>
    </div>
  )
}