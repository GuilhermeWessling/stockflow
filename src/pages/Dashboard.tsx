import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  BadgeDollarSign,
  ClipboardPlus,
  Package,
  Plus,
  ShoppingCart,
  Warehouse,
  XCircle,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { useMemo, useState } from 'react'
import { useI18n } from '../components/providers/I18nProvider'
import { useAuthUser } from '../hooks/useAuthUser'
import { useUserMovements } from '../hooks/useUserMovements'
import { useUserProducts } from '../hooks/useUserProducts'
import { useUserSettings } from '../hooks/useUserSettings'
import { formatCurrency } from '../utils/currency'

const pageCopy = {
  pt: {
    title: 'Dashboard',
    description: 'Visão geral do seu estoque e operações',
    addProduct: 'Adicionar Produto',
    quickEntry: 'Registrar Entrada',
    quickExit: 'Registrar Saída',
    totalProducts: 'Total de Produtos',
    totalProductsSub: 'Base catalogada',
    itemsInStock: 'Itens em estoque',
    itemsInStockSub: 'Volume atual',
    lowStock: 'Estoque baixo',
    lowStockSub: 'Abaixo do mínimo',
    outOfStock: 'Ruptura',
    outOfStockSub: 'Sem disponibilidade',
    stockValue: 'Valor em estoque',
    stockValueSub: 'Capital imobilizado',
    movementTitle: 'Movimentação de Estoque',
    movementSub: 'Últimos 7 dias',
    salesTrendTitle: 'Tendência de Vendas',
    salesTrendSub: 'Últimos 7 meses',
    entries: 'Entradas',
    exits: 'Saídas',
    sales: 'Vendas',
    estimate: 'Estimativa',
    topProductsTitle: 'Produtos Mais Vendidos',
    topProductsSub: 'Este mês',
    stockAlertsTitle: 'Alertas de Estoque',
    stockAlertsSub: 'Produtos críticos',
    recentTitle: 'Atividades Recentes',
    recentSub: 'Últimas movimentações',
    fullHistory: 'Ver histórico completo',
    seeAll: 'Ver todos',
    noData: 'Sem dados suficientes.',
    noAlerts: 'Nenhum alerta no momento.',
    noActivities: 'Nenhuma atividade recente.',
    units: 'un.',
    min: 'Min',
    outOfStockBadge: 'Sem estoque',
    lowStockBadge: 'Estoque baixo',
    entryLabel: 'Entrada de estoque',
    exitLabel: 'Saída de estoque',
    adjustmentLabel: 'Ajuste de estoque',
    system: 'Sistema',
    today: 'Hoje',
    yesterday: 'Ontem',
    day: 'Dia',
    month: 'Mês',
    monthValue: 'Valor',
  },
  en: {
    title: 'Dashboard',
    description: 'General view of your inventory and operations',
    addProduct: 'Add Product',
    quickEntry: 'Register Entry',
    quickExit: 'Register Exit',
    totalProducts: 'Total Products',
    totalProductsSub: 'Catalog base',
    itemsInStock: 'Items in stock',
    itemsInStockSub: 'Current volume',
    lowStock: 'Low stock',
    lowStockSub: 'Below minimum',
    outOfStock: 'Stockout',
    outOfStockSub: 'Unavailable',
    stockValue: 'Stock value',
    stockValueSub: 'Capital tied up',
    movementTitle: 'Inventory Movement',
    movementSub: 'Last 7 days',
    salesTrendTitle: 'Sales Trend',
    salesTrendSub: 'Last 7 months',
    entries: 'Entries',
    exits: 'Exits',
    sales: 'Sales',
    estimate: 'Estimate',
    topProductsTitle: 'Top Selling Products',
    topProductsSub: 'This month',
    stockAlertsTitle: 'Stock Alerts',
    stockAlertsSub: 'Critical products',
    recentTitle: 'Recent Activities',
    recentSub: 'Latest movements',
    fullHistory: 'View full history',
    seeAll: 'See all',
    noData: 'Not enough data.',
    noAlerts: 'No alerts at the moment.',
    noActivities: 'No recent activities.',
    units: 'units',
    min: 'Min',
    outOfStockBadge: 'Out of stock',
    lowStockBadge: 'Low stock',
    entryLabel: 'Stock entry',
    exitLabel: 'Stock exit',
    adjustmentLabel: 'Stock adjustment',
    system: 'System',
    today: 'Today',
    yesterday: 'Yesterday',
    day: 'Day',
    month: 'Month',
    monthValue: 'Value',
  },
  fr: {
    title: 'Tableau de bord',
    description: 'Vue générale de votre stock et de vos opérations',
    addProduct: 'Ajouter un produit',
    quickEntry: 'Enregistrer Entrée',
    quickExit: 'Enregistrer Sortie',
    totalProducts: 'Total Produits',
    totalProductsSub: 'Base cataloguée',
    itemsInStock: 'Articles en stock',
    itemsInStockSub: 'Volume actuel',
    lowStock: 'Stock faible',
    lowStockSub: 'Sous le minimum',
    outOfStock: 'Rupture',
    outOfStockSub: 'Sans disponibilité',
    stockValue: 'Valeur du stock',
    stockValueSub: 'Capital immobilisé',
    movementTitle: 'Mouvement du Stock',
    movementSub: '7 derniers jours',
    salesTrendTitle: 'Tendance des Ventes',
    salesTrendSub: '7 derniers mois',
    entries: 'Entrées',
    exits: 'Sorties',
    sales: 'Ventes',
    estimate: 'Estimation',
    topProductsTitle: 'Produits les Plus Vendus',
    topProductsSub: 'Ce mois-ci',
    stockAlertsTitle: 'Alertes de Stock',
    stockAlertsSub: 'Produits critiques',
    recentTitle: 'Activités Récentes',
    recentSub: 'Derniers mouvements',
    fullHistory: "Voir l'historique complet",
    seeAll: 'Voir tout',
    noData: 'Données insuffisantes.',
    noAlerts: 'Aucune alerte pour le moment.',
    noActivities: 'Aucune activité récente.',
    units: 'u.',
    min: 'Min',
    outOfStockBadge: 'Rupture',
    lowStockBadge: 'Stock faible',
    entryLabel: 'Entrée de stock',
    exitLabel: 'Sortie de stock',
    adjustmentLabel: 'Ajustement du stock',
    system: 'Système',
    today: "Aujourd'hui",
    yesterday: 'Hier',
    day: 'Jour',
    month: 'Mois',
    monthValue: 'Valeur',
  },
  es: {
    title: 'Dashboard',
    description: 'Vista general de tu inventario y operaciones',
    addProduct: 'Agregar Producto',
    quickEntry: 'Registrar Entrada',
    quickExit: 'Registrar Salida',
    totalProducts: 'Total de Productos',
    totalProductsSub: 'Base catalogada',
    itemsInStock: 'Ítems en stock',
    itemsInStockSub: 'Volumen actual',
    lowStock: 'Stock bajo',
    lowStockSub: 'Debajo del mínimo',
    outOfStock: 'Ruptura',
    outOfStockSub: 'Sin disponibilidad',
    stockValue: 'Valor en stock',
    stockValueSub: 'Capital inmovilizado',
    movementTitle: 'Movimiento de Inventario',
    movementSub: 'Últimos 7 días',
    salesTrendTitle: 'Tendencia de Ventas',
    salesTrendSub: 'Últimos 7 meses',
    entries: 'Entradas',
    exits: 'Salidas',
    sales: 'Ventas',
    estimate: 'Estimación',
    topProductsTitle: 'Productos Más Vendidos',
    topProductsSub: 'Este mes',
    stockAlertsTitle: 'Alertas de Stock',
    stockAlertsSub: 'Productos críticos',
    recentTitle: 'Actividades Recientes',
    recentSub: 'Últimos movimientos',
    fullHistory: 'Ver historial completo',
    seeAll: 'Ver todos',
    noData: 'Sin datos suficientes.',
    noAlerts: 'No hay alertas en este momento.',
    noActivities: 'No hay actividades recientes.',
    units: 'un.',
    min: 'Min',
    outOfStockBadge: 'Sin stock',
    lowStockBadge: 'Stock bajo',
    entryLabel: 'Entrada de stock',
    exitLabel: 'Salida de stock',
    adjustmentLabel: 'Ajuste de stock',
    system: 'Sistema',
    today: 'Hoy',
    yesterday: 'Ayer',
    day: 'Día',
    month: 'Mes',
    monthValue: 'Valor',
  },
} as const

function toDate(value: any) {
  if (!value) return null
  if (value instanceof Date) return value
  if (typeof value?.seconds === 'number') return new Date(value.seconds * 1000)
  const parsed = new Date(value)
  return Number.isNaN(parsed.getTime()) ? null : parsed
}

function startOfDay(date: Date) {
  const next = new Date(date)
  next.setHours(0, 0, 0, 0)
  return next
}

function isSameDay(a: Date, b: Date) {
  return startOfDay(a).getTime() === startOfDay(b).getTime()
}

function getMonthLabels(locale: 'pt' | 'en' | 'fr' | 'es') {
  if (locale === 'en') return ['Sep', 'Oct', 'Nov', 'Dec', 'Jan', 'Feb', 'Mar']
  if (locale === 'fr') return ['Sep', 'Oct', 'Nov', 'Déc', 'Jan', 'Fév', 'Mar']
  if (locale === 'es') return ['Sep', 'Oct', 'Nov', 'Dic', 'Ene', 'Feb', 'Mar']
  return ['Set', 'Out', 'Nov', 'Dez', 'Jan', 'Fev', 'Mar']
}

function DashboardMetricCard({
  title,
  value,
  subtitle,
  icon,
  tone = 'blue',
}: {
  title: string
  value: string
  subtitle: string
  icon: React.ReactNode
  tone?: 'blue' | 'indigo' | 'amber' | 'rose' | 'emerald'
}) {
  const toneMap = {
    blue: 'bg-blue-50 text-blue-600 dark:bg-blue-950/30 dark:text-blue-300',
    indigo: 'bg-indigo-50 text-indigo-600 dark:bg-indigo-950/30 dark:text-indigo-300',
    amber: 'bg-amber-50 text-amber-600 dark:bg-amber-950/30 dark:text-amber-300',
    rose: 'bg-rose-50 text-rose-600 dark:bg-rose-950/30 dark:text-rose-300',
    emerald: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/30 dark:text-emerald-300',
  }

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{title}</p>
          <h3 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            {value}
          </h3>
          <p className="mt-2 text-sm text-slate-400 dark:text-slate-500">{subtitle}</p>
        </div>

        <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${toneMap[tone]}`}>
          {icon}
        </div>
      </div>
    </div>
  )
}

function SectionCard({
  title,
  subtitle,
  action,
  children,
}: {
  title: string
  subtitle: string
  action?: React.ReactNode
  children: React.ReactNode
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="mb-5 flex items-start justify-between gap-4">
        <div>
          <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">{title}</h3>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{subtitle}</p>
        </div>
        {action}
      </div>
      {children}
    </div>
  )
}

function ChartTooltip({
  title,
  items,
}: {
  title: string
  items: Array<{ label: string; value: string; color?: string }>
}) {
  return (
    <div className="pointer-events-none absolute bottom-[calc(100%+10px)] left-1/2 z-20 min-w-[160px] -translate-x-1/2 rounded-xl border border-slate-200 bg-white px-3 py-2 shadow-xl dark:border-slate-700 dark:bg-slate-900">
      <p className="mb-2 text-xs font-semibold uppercase tracking-[0.12em] text-slate-500 dark:text-slate-400">
        {title}
      </p>

      <div className="space-y-1.5">
        {items.map((item) => (
          <div key={item.label} className="flex items-center justify-between gap-4 text-xs">
            <div className="flex items-center gap-2">
              {item.color ? <span className={`h-2.5 w-2.5 rounded-full ${item.color}`} /> : null}
              <span className="text-slate-500 dark:text-slate-400">{item.label}</span>
            </div>
            <span className="font-semibold text-slate-900 dark:text-slate-100">{item.value}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

function MiniBarChart({
  entryData,
  exitData,
  labels,
  copy,
}: {
  entryData: number[]
  exitData: number[]
  labels: string[]
  copy: { entries: string; exits: string; day: string }
}) {
  const maxValue = Math.max(1, ...entryData, ...exitData)
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null)

  return (
    <div>
      <div className="grid h-[230px] grid-cols-7 items-end gap-4 rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-800/50">
        {labels.map((label, index) => (
          <div
            key={label}
            className="relative flex h-full flex-col items-center justify-end gap-2"
            onMouseEnter={() => setHoveredIndex(index)}
            onMouseLeave={() => setHoveredIndex(null)}
          >
            {hoveredIndex === index ? (
              <ChartTooltip
                title={`${copy.day}: ${label}`}
                items={[
                  { label: copy.entries, value: String(entryData[index]), color: 'bg-emerald-500' },
                  { label: copy.exits, value: String(exitData[index]), color: 'bg-blue-500' },
                ]}
              />
            ) : null}

            <div className="flex h-full items-end gap-1">
              <div
                className="w-6 rounded-t-md bg-emerald-500/95 transition-all duration-200 hover:opacity-80"
                style={{ height: `${(entryData[index] / maxValue) * 100}%` }}
              />
              <div
                className="w-6 rounded-t-md bg-blue-500/95 transition-all duration-200 hover:opacity-80"
                style={{ height: `${(exitData[index] / maxValue) * 100}%` }}
              />
            </div>

            <span className="text-xs text-slate-500 dark:text-slate-400">{label}</span>
          </div>
        ))}
      </div>

      <div className="mt-4 flex items-center justify-center gap-5 text-sm">
        <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400">
          <span className="h-3 w-3 rounded-sm bg-emerald-500" />
          <span>{copy.entries}</span>
        </div>
        <div className="flex items-center gap-2 text-blue-600 dark:text-blue-400">
          <span className="h-3 w-3 rounded-sm bg-blue-500" />
          <span>{copy.exits}</span>
        </div>
      </div>
    </div>
  )
}

function MiniLineChart({
  salesData,
  estimateData,
  labels,
  copy,
}: {
  salesData: number[]
  estimateData: number[]
  labels: string[]
  copy: { sales: string; estimate: string; month: string; monthValue: string }
}) {
  const width = 560
  const height = 230
  const paddingX = 30
  const paddingY = 22
  const maxValue = Math.max(1, ...salesData, ...estimateData)
  const chartHeight = height - paddingY * 2
  const chartWidth = width - paddingX * 2
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null)

  const points = labels.map((_, index) => {
    const x = paddingX + (index * chartWidth) / Math.max(labels.length - 1, 1)
    const salesY = height - paddingY - (salesData[index] / maxValue) * chartHeight
    const estimateY = height - paddingY - (estimateData[index] / maxValue) * chartHeight

    return {
      x,
      salesY,
      estimateY,
      salesValue: salesData[index],
      estimateValue: estimateData[index],
      label: labels[index],
    }
  })

  function buildPath(values: number[]) {
    return values
      .map((value, index) => {
        const x = paddingX + (index * chartWidth) / Math.max(values.length - 1, 1)
        const y = height - paddingY - (value / maxValue) * chartHeight
        return `${index === 0 ? 'M' : 'L'} ${x} ${y}`
      })
      .join(' ')
  }

  const salesPath = buildPath(salesData)
  const estimatePath = buildPath(estimateData)
  const activePoint = hoveredIndex !== null ? points[hoveredIndex] : null

  return (
    <div>
      <div className="relative rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-800/50">
        {activePoint ? (
          <div
            className="absolute z-20"
            style={{
              left: `${activePoint.x}px`,
              top: '10px',
              transform: 'translateX(-50%)',
            }}
          >
            <ChartTooltip
              title={`${copy.month}: ${activePoint.label}`}
              items={[
                {
                  label: copy.sales,
                  value: `${activePoint.salesValue}`,
                  color: 'bg-blue-500',
                },
                {
                  label: copy.estimate,
                  value: `${activePoint.estimateValue}`,
                  color: 'bg-slate-400',
                },
              ]}
            />
          </div>
        ) : null}

        <svg viewBox={`0 0 ${width} ${height}`} className="h-[230px] w-full">
          {[0, 1, 2, 3].map((line) => {
            const y = paddingY + (line * chartHeight) / 3
            return (
              <line
                key={line}
                x1={paddingX}
                y1={y}
                x2={width - paddingX}
                y2={y}
                stroke="currentColor"
                className="text-slate-200 dark:text-slate-700"
                strokeDasharray="4 4"
              />
            )
          })}

          {points.map((point, index) => (
            <line
              key={index}
              x1={point.x}
              y1={paddingY}
              x2={point.x}
              y2={height - paddingY}
              stroke="currentColor"
              className={`${
                hoveredIndex === index
                  ? 'text-blue-300 dark:text-blue-700'
                  : 'text-slate-100 dark:text-slate-800'
              }`}
              strokeDasharray={hoveredIndex === index ? '4 4' : '0 0'}
            />
          ))}

          {activePoint ? (
            <line
              x1={activePoint.x}
              y1={paddingY}
              x2={activePoint.x}
              y2={height - paddingY}
              stroke="currentColor"
              className="text-blue-400 dark:text-blue-500"
              strokeDasharray="5 5"
              strokeWidth="1.5"
            />
          ) : null}

          <path
            d={estimatePath}
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeDasharray="5 5"
            className="text-slate-400 dark:text-slate-500"
          />

          <path
            d={salesPath}
            fill="none"
            stroke="currentColor"
            strokeWidth={activePoint ? '3.5' : '3'}
            className="text-blue-500"
          />

          {points.map((point, index) => {
            const isActive = hoveredIndex === index

            return (
              <g key={index}>
                <rect
                  x={index === 0 ? point.x - 18 : (points[index - 1].x + point.x) / 2}
                  y={0}
                  width={
                    index === points.length - 1
                      ? width - paddingX - (index === 0 ? point.x - 18 : (points[index - 1].x + point.x) / 2)
                      : (points[index + 1].x + point.x) / 2 -
                        (index === 0 ? point.x - 18 : (points[index - 1].x + point.x) / 2)
                  }
                  height={height}
                  fill="transparent"
                  onMouseEnter={() => setHoveredIndex(index)}
                  onMouseLeave={() => setHoveredIndex(null)}
                  className="cursor-pointer"
                />

                <circle
                  cx={point.x}
                  cy={point.estimateY}
                  r={isActive ? '4.5' : '3.5'}
                  className="fill-slate-400 transition-all duration-150 dark:fill-slate-500"
                />

                <circle
                  cx={point.x}
                  cy={point.salesY}
                  r={isActive ? '7' : '4.5'}
                  className="fill-blue-500 transition-all duration-150"
                />

                {isActive ? (
                  <>
                    <circle
                      cx={point.x}
                      cy={point.salesY}
                      r="11"
                      className="fill-blue-500/15"
                    />
                    <circle
                      cx={point.x}
                      cy={point.salesY}
                      r="7"
                      className="fill-blue-500"
                    />
                    <circle
                      cx={point.x}
                      cy={point.salesY}
                      r="3"
                      className="fill-white"
                    />
                  </>
                ) : null}
              </g>
            )
          })}
        </svg>

        <div className="mt-2 flex justify-between px-1 text-xs">
          {labels.map((label, index) => (
            <button
              key={label}
              type="button"
              onMouseEnter={() => setHoveredIndex(index)}
              onMouseLeave={() => setHoveredIndex(null)}
              className={`rounded-md px-2 py-1 transition ${
                hoveredIndex === index
                  ? 'bg-blue-50 font-semibold text-blue-600 dark:bg-blue-950/30 dark:text-blue-300'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {activePoint ? (
          <div className="mt-3 flex items-center justify-between rounded-xl border border-blue-100 bg-blue-50/70 px-3 py-2 dark:border-blue-900/30 dark:bg-blue-950/15">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-blue-600 dark:text-blue-300">
                {copy.month}: {activePoint.label}
              </p>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                {copy.monthValue}
              </p>
            </div>

            <div className="flex items-center gap-5 text-sm">
              <div className="text-right">
                <p className="text-slate-500 dark:text-slate-400">{copy.sales}</p>
                <p className="font-semibold text-blue-600 dark:text-blue-300">
                  {activePoint.salesValue}
                </p>
              </div>

              <div className="text-right">
                <p className="text-slate-500 dark:text-slate-400">{copy.estimate}</p>
                <p className="font-semibold text-slate-700 dark:text-slate-200">
                  {activePoint.estimateValue}
                </p>
              </div>
            </div>
          </div>
        ) : null}
      </div>

      <div className="mt-4 flex items-center justify-center gap-5 text-sm">
        <div className="flex items-center gap-2 text-blue-600 dark:text-blue-400">
          <span className="h-3 w-3 rounded-full bg-blue-500" />
          <span>{copy.sales}</span>
        </div>
        <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400">
          <span className="h-3 w-3 rounded-full bg-slate-400" />
          <span>{copy.estimate}</span>
        </div>
      </div>
    </div>
  )
}

export default function Dashboard() {
  const { user } = useAuthUser()
  const { products, loading: productsLoading } = useUserProducts(user?.uid)
  const { movements, loading: movementsLoading } = useUserMovements(user?.uid)
  const { settings } = useUserSettings(user?.uid)
  const { locale } = useI18n()

  const copy = pageCopy[locale]
  const currency = settings.defaultCurrency || 'BRL'

  const totalProducts = products.length
  const itemsInStock = products.reduce((acc, item) => acc + Number(item.stock || 0), 0)
  const lowStockCount = products.filter((item) => item.status === 'low_stock').length
  const outOfStockCount = products.filter((item) => item.status === 'out_of_stock').length
  const stockValue = products.reduce(
    (acc, item) => acc + Number(item.stock || 0) * Number(item.costPrice || 0),
    0,
  )

  const stockAlerts = useMemo(() => {
    return products
      .filter((item) => item.status === 'low_stock' || item.status === 'out_of_stock')
      .sort((a, b) => Number(a.stock || 0) - Number(b.stock || 0))
      .slice(0, 3)
  }, [products])

  const recentActivities = useMemo(() => {
    return [...movements]
      .sort((a, b) => {
        const da = toDate(a.createdAt)?.getTime() || 0
        const db = toDate(b.createdAt)?.getTime() || 0
        return db - da
      })
      .slice(0, 3)
  }, [movements])

  const topProducts = useMemo(() => {
    const currentMonth = new Date().getMonth()
    const currentYear = new Date().getFullYear()

    const exitMap = new Map<string, { productName: string; total: number }>()

    movements.forEach((movement) => {
      if (movement.type !== 'exit') return
      const movementDate = toDate(movement.createdAt)
      if (!movementDate) return
      if (
        movementDate.getMonth() !== currentMonth ||
        movementDate.getFullYear() !== currentYear
      ) {
        return
      }

      const key = movement.productName || 'unknown'
      const current = exitMap.get(key) || {
        productName: movement.productName || 'Produto',
        total: 0,
      }

      current.total += Number(movement.quantity || 0)
      exitMap.set(key, current)
    })

    return [...exitMap.values()].sort((a, b) => b.total - a.total).slice(0, 5)
  }, [movements])

  const movementChart = useMemo(() => {
    const today = startOfDay(new Date())
    const days = Array.from({ length: 7 }, (_, index) => {
      const date = new Date(today)
      date.setDate(today.getDate() - (6 - index))
      return date
    })

    const entryData = new Array(7).fill(0)
    const exitData = new Array(7).fill(0)

    movements.forEach((movement) => {
      const date = toDate(movement.createdAt)
      if (!date) return

      const dayIndex = days.findIndex((day) => isSameDay(day, date))
      if (dayIndex === -1) return

      if (movement.type === 'entry') entryData[dayIndex] += Number(movement.quantity || 0)
      if (movement.type === 'exit') exitData[dayIndex] += Number(movement.quantity || 0)
    })

    return {
      entryData,
      exitData,
      labels: days.map((date) => {
        const day = String(date.getDate()).padStart(2, '0')
        const month = String(date.getMonth() + 1).padStart(2, '0')
        return `${day}/${month}`
      }),
    }
  }, [movements])

  const salesTrend = useMemo(() => {
    const now = new Date()
    const monthBuckets = Array.from({ length: 7 }, (_, index) => {
      const date = new Date(now.getFullYear(), now.getMonth() - (6 - index), 1)
      return {
        year: date.getFullYear(),
        month: date.getMonth(),
      }
    })

    const salesData = new Array(7).fill(0)

    movements.forEach((movement) => {
      if (movement.type !== 'exit') return
      const movementDate = toDate(movement.createdAt)
      if (!movementDate) return

      const bucketIndex = monthBuckets.findIndex(
        (bucket) =>
          bucket.year === movementDate.getFullYear() &&
          bucket.month === movementDate.getMonth(),
      )

      if (bucketIndex === -1) return

      salesData[bucketIndex] += Number(movement.quantity || 0)
    })

    const estimateData = salesData.map((value, index, array) => {
      const prev = array[index - 1] ?? value
      const next = array[index + 1] ?? value
      return Math.round((prev + value + next) / 3)
    })

    return {
      salesData,
      estimateData,
      labels: getMonthLabels(locale),
    }
  }, [movements, locale])

  function getMovementLabel(type: string) {
    if (type === 'entry') return copy.entryLabel
    if (type === 'exit') return copy.exitLabel
    return copy.adjustmentLabel
  }

  function getRelativeDate(dateValue: any) {
    const date = toDate(dateValue)
    if (!date) return '—'

    const now = new Date()
    const today = startOfDay(now)
    const yesterday = new Date(today)
    yesterday.setDate(today.getDate() - 1)

    const localeCode =
      locale === 'pt'
        ? 'pt-BR'
        : locale === 'en'
          ? 'en-US'
          : locale === 'fr'
            ? 'fr-FR'
            : 'es-ES'

    if (isSameDay(date, today)) {
      return `${copy.today}, ${date.toLocaleTimeString(localeCode, {
        hour: '2-digit',
        minute: '2-digit',
      })}`
    }

    if (isSameDay(date, yesterday)) {
      return `${copy.yesterday}, ${date.toLocaleTimeString(localeCode, {
        hour: '2-digit',
        minute: '2-digit',
      })}`
    }

    return date.toLocaleString(localeCode, {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  if (productsLoading || movementsLoading) {
    return (
      <div className="space-y-6">
        <div>
          <div className="h-10 w-56 animate-pulse rounded-xl bg-slate-200 dark:bg-slate-800" />
          <div className="mt-3 h-5 w-80 animate-pulse rounded-lg bg-slate-200 dark:bg-slate-800" />
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            {copy.title}
          </h1>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
            {copy.description}
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <Link
            to="/movements/new?type=entry&reason=purchase"
            className="inline-flex h-12 items-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <ClipboardPlus size={18} />
            {copy.quickEntry}
          </Link>

          <Link
            to="/movements/new?type=exit&reason=sale"
            className="inline-flex h-12 items-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <ShoppingCart size={18} />
            {copy.quickExit}
          </Link>

          <Link
            to="/products/new"
            className="inline-flex h-12 items-center gap-2 rounded-2xl bg-blue-600 px-5 text-sm font-semibold text-white transition hover:bg-blue-700"
          >
            <Plus size={18} />
            {copy.addProduct}
          </Link>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
        <DashboardMetricCard
          title={copy.totalProducts}
          value={String(totalProducts)}
          subtitle={copy.totalProductsSub}
          icon={<Package size={20} />}
          tone="blue"
        />
        <DashboardMetricCard
          title={copy.itemsInStock}
          value={String(itemsInStock)}
          subtitle={copy.itemsInStockSub}
          icon={<Warehouse size={20} />}
          tone="indigo"
        />
        <DashboardMetricCard
          title={copy.lowStock}
          value={String(lowStockCount)}
          subtitle={copy.lowStockSub}
          icon={<AlertTriangle size={20} />}
          tone="amber"
        />
        <DashboardMetricCard
          title={copy.outOfStock}
          value={String(outOfStockCount)}
          subtitle={copy.outOfStockSub}
          icon={<XCircle size={20} />}
          tone="rose"
        />
        <DashboardMetricCard
          title={copy.stockValue}
          value={formatCurrency(stockValue, currency)}
          subtitle={copy.stockValueSub}
          icon={<BadgeDollarSign size={20} />}
          tone="emerald"
        />
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.4fr_1fr]">
        <SectionCard title={copy.movementTitle} subtitle={copy.movementSub}>
          {movements.length > 0 ? (
            <MiniBarChart
              entryData={movementChart.entryData}
              exitData={movementChart.exitData}
              labels={movementChart.labels}
              copy={{
                entries: copy.entries,
                exits: copy.exits,
                day: copy.day,
              }}
            />
          ) : (
            <p className="text-sm text-slate-500 dark:text-slate-400">{copy.noData}</p>
          )}
        </SectionCard>

        <SectionCard title={copy.salesTrendTitle} subtitle={copy.salesTrendSub}>
          {movements.length > 0 ? (
            <MiniLineChart
              salesData={salesTrend.salesData}
              estimateData={salesTrend.estimateData}
              labels={salesTrend.labels}
              copy={{
                sales: copy.sales,
                estimate: copy.estimate,
                month: copy.month,
                monthValue: copy.monthValue,
              }}
            />
          ) : (
            <p className="text-sm text-slate-500 dark:text-slate-400">{copy.noData}</p>
          )}
        </SectionCard>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1fr_1fr_1.2fr]">
        <SectionCard title={copy.topProductsTitle} subtitle={copy.topProductsSub}>
          {topProducts.length === 0 ? (
            <p className="text-sm text-slate-500 dark:text-slate-400">{copy.noData}</p>
          ) : (
            <div className="space-y-4">
              {topProducts.map((item, index) => (
                <div
                  key={`${item.productName}-${index}`}
                  className="flex items-center justify-between gap-4 rounded-xl bg-slate-50 px-4 py-3 dark:bg-slate-800/50"
                >
                  <div>
                    <p className="font-semibold text-slate-900 dark:text-slate-100">
                      {item.productName}
                    </p>
                    <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                      {copy.sales}
                    </p>
                  </div>
                  <span className="text-lg font-bold text-blue-600 dark:text-blue-400">
                    {item.total} {copy.units}
                  </span>
                </div>
              ))}
            </div>
          )}
        </SectionCard>

        <SectionCard
          title={copy.stockAlertsTitle}
          subtitle={copy.stockAlertsSub}
          action={
            <Link
              to="/alerts"
              className="text-sm font-semibold text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300"
            >
              {copy.seeAll}
            </Link>
          }
        >
          {stockAlerts.length === 0 ? (
            <p className="text-sm text-slate-500 dark:text-slate-400">{copy.noAlerts}</p>
          ) : (
            <div className="space-y-4">
              {stockAlerts.map((item) => (
                <div
                  key={item.id}
                  className="rounded-xl border border-slate-200 p-4 dark:border-slate-700"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-semibold text-slate-900 dark:text-slate-100">
                        {item.name}
                      </p>
                      <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                        {copy.min}: {item.minStock} {copy.units}
                      </p>
                    </div>

                    <span
                      className={`inline-flex rounded-xl px-3 py-1 text-xs font-semibold ${
                        item.status === 'out_of_stock'
                          ? 'bg-rose-50 text-rose-700 dark:bg-rose-950/30 dark:text-rose-300'
                          : 'bg-amber-50 text-amber-700 dark:bg-amber-950/30 dark:text-amber-300'
                      }`}
                    >
                      {item.status === 'out_of_stock' ? copy.outOfStockBadge : copy.lowStockBadge}
                    </span>
                  </div>

                  <p className="mt-3 text-sm text-slate-700 dark:text-slate-300">
                    {item.stock} {copy.units}
                  </p>
                </div>
              ))}
            </div>
          )}
        </SectionCard>

        <SectionCard
          title={copy.recentTitle}
          subtitle={copy.recentSub}
          action={
            <Link
              to="/movements"
              className="text-sm font-semibold text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300"
            >
              {copy.fullHistory}
            </Link>
          }
        >
          {recentActivities.length === 0 ? (
            <p className="text-sm text-slate-500 dark:text-slate-400">{copy.noActivities}</p>
          ) : (
            <div className="space-y-4">
              {recentActivities.map((movement) => {
                const dateLabel = getRelativeDate(movement.createdAt)

                const typeLabel = getMovementLabel(movement.type)

                const icon =
                  movement.type === 'entry' ? (
                    <ArrowDown size={16} />
                  ) : movement.type === 'exit' ? (
                    <ArrowUp size={16} />
                  ) : (
                    <Warehouse size={16} />
                  )

                const tone =
                  movement.type === 'entry'
                    ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/30 dark:text-emerald-400'
                    : movement.type === 'exit'
                      ? 'bg-blue-50 text-blue-600 dark:bg-blue-950/30 dark:text-blue-400'
                      : 'bg-amber-50 text-amber-600 dark:bg-amber-950/30 dark:text-amber-400'

                const deltaLabel =
                  movement.type === 'entry'
                    ? `+${movement.quantity}`
                    : movement.type === 'exit'
                      ? `-${movement.quantity}`
                      : movement.resultingStock !== undefined && movement.previousStock !== undefined
                        ? movement.resultingStock - movement.previousStock > 0
                          ? `+${movement.resultingStock - movement.previousStock}`
                          : `${movement.resultingStock - movement.previousStock}`
                        : String(movement.quantity)

                return (
                  <div
                    key={movement.id}
                    className="flex items-start gap-3 rounded-xl border border-slate-200 p-4 dark:border-slate-700"
                  >
                    <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${tone}`}>
                      {icon}
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="font-semibold text-slate-900 dark:text-slate-100">
                          {movement.productName}
                        </p>
                        <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                          {dateLabel}
                        </span>
                      </div>

                      <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{typeLabel}</p>

                      <div className="mt-2 flex flex-wrap items-center gap-3 text-sm">
                        <span className="font-semibold text-slate-700 dark:text-slate-300">
                          {deltaLabel} {copy.units}
                        </span>
                        <span className="text-slate-400 dark:text-slate-500">
                          {movement.responsible || copy.system}
                        </span>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </SectionCard>
      </div>
    </div>
  )
}