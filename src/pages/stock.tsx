import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { Box, Search, TrendingDown, TrendingUp } from 'lucide-react'
import { useMemo, useState, type ReactNode } from 'react'
import { useI18n } from '../components/providers/I18nProvider'
import StockTable from '../components/stock/StockTable'
import { useAuthUser } from '../hooks/useAuthUser'
import { useUserMovements } from '../hooks/useUserMovements'
import { useUserProducts } from '../hooks/useUserProducts'
import { useUserSettings } from '../hooks/useUserSettings'
import type { StockMovement } from '../types/movement'
import type { Product } from '../types/product'
import { formatCurrency } from '../utils/currency'

const pageCopy = {
  pt: {
    title: 'Estoque',
    description: 'Visão detalhada do inventário atual',
    searchPlaceholder: 'Buscar produtos, SKU, categorias...',
    totalItems: 'Total de Itens',
    totalItemsDelta: 'vs mês anterior',
    totalStockValue: 'Valor Total do Estoque',
    averageItemValue: 'Valor Médio por Item',
    stockByCategory: 'Estoque por Categoria',
    stockByCategoryDescription: 'Distribuição de itens por categoria',
    productBreakdown: 'Detalhamento por Produto',
    productBreakdownDescription: 'Todos os produtos em estoque',
    noChartData: 'Sem dados por categoria.',
    noDelta: 'Sem base comparativa',
    loading: 'Carregando estoque...',
    uncategorized: 'Sem categoria',
    itemMetricLabel: 'itens',
  },
  en: {
    title: 'Stock',
    description: 'Detailed view of the current inventory',
    searchPlaceholder: 'Search products, SKU, categories...',
    totalItems: 'Total Items',
    totalItemsDelta: 'vs previous month',
    totalStockValue: 'Total Stock Value',
    averageItemValue: 'Average Value per Item',
    stockByCategory: 'Stock by Category',
    stockByCategoryDescription: 'Item distribution by category',
    productBreakdown: 'Product Breakdown',
    productBreakdownDescription: 'All products in stock',
    noChartData: 'No category data.',
    noDelta: 'No comparison baseline',
    loading: 'Loading stock...',
    uncategorized: 'Uncategorized',
    itemMetricLabel: 'items',
  },
  fr: {
    title: 'Stock',
    description: 'Vue détaillée de l’inventaire actuel',
    searchPlaceholder: 'Rechercher des produits, SKU, catégories...',
    totalItems: 'Total des Articles',
    totalItemsDelta: 'vs mois précédent',
    totalStockValue: 'Valeur Totale du Stock',
    averageItemValue: 'Valeur Moyenne par Article',
    stockByCategory: 'Stock par Catégorie',
    stockByCategoryDescription: 'Répartition des articles par catégorie',
    productBreakdown: 'Détail par Produit',
    productBreakdownDescription: 'Tous les produits en stock',
    noChartData: 'Aucune donnée par catégorie.',
    noDelta: 'Pas de base comparative',
    loading: 'Chargement du stock...',
    uncategorized: 'Sans catégorie',
    itemMetricLabel: 'articles',
  },
  es: {
    title: 'Inventario',
    description: 'Vista detallada del inventario actual',
    searchPlaceholder: 'Buscar productos, SKU, categorías...',
    totalItems: 'Total de Ítems',
    totalItemsDelta: 'vs mes anterior',
    totalStockValue: 'Valor Total del Inventario',
    averageItemValue: 'Valor Medio por Ítem',
    stockByCategory: 'Inventario por Categoría',
    stockByCategoryDescription: 'Distribución de ítems por categoría',
    productBreakdown: 'Detalle por Producto',
    productBreakdownDescription: 'Todos los productos en inventario',
    noChartData: 'Sin datos por categoría.',
    noDelta: 'Sin base comparativa',
    loading: 'Cargando inventario...',
    uncategorized: 'Sin categoría',
    itemMetricLabel: 'ítems',
  },
} as const

const categoryPalette = [
  '#3B82F6',
  '#10B981',
  '#F59E0B',
  '#8B5CF6',
  '#EF4444',
  '#06B6D4',
  '#6366F1',
  '#14B8A6',
]

function toDate(value?: string | { seconds?: number } | null) {
  if (!value) return null

  if (typeof value === 'string') {
    const date = new Date(value)
    return Number.isNaN(date.getTime()) ? null : date
  }

  if (value.seconds) return new Date(value.seconds * 1000)

  return null
}

function getMovementDelta(movement: StockMovement) {
  const quantity = Number(movement.quantity || 0)

  if (movement.type === 'entry') return quantity
  if (movement.type === 'exit') return -quantity

  if (
    typeof movement.resultingStock === 'number' &&
    typeof movement.previousStock === 'number'
  ) {
    return Number(movement.resultingStock) - Number(movement.previousStock)
  }

  return 0
}

function getDeltaPercentage(current: number, previous: number | null) {
  if (previous === null || previous <= 0) return null
  return ((current - previous) / previous) * 100
}

function getPreviousTotals(products: Product[], movements: StockMovement[]) {
  const threshold = new Date()
  threshold.setDate(threshold.getDate() - 30)

  const byProduct = new Map<string, number>()

  for (const movement of movements) {
    const movementDate = toDate(movement.createdAt)
    if (!movementDate || movementDate < threshold) continue

    const previous = byProduct.get(movement.productId) || 0
    byProduct.set(movement.productId, previous + getMovementDelta(movement))
  }

  let previousItems = 0
  let previousValue = 0

  for (const product of products) {
    const currentStock = Number(product.stock || 0)
    const deltaLast30 = byProduct.get(product.id) || 0
    const previousStock = Math.max(currentStock - deltaLast30, 0)

    previousItems += previousStock
    previousValue += previousStock * Number(product.salePrice || 0)
  }

  return { previousItems, previousValue }
}

export default function Stock() {
  const { user } = useAuthUser()
  const { products, loading: productsLoading } = useUserProducts(user?.uid)
  const { movements } = useUserMovements(user?.uid)
  const { settings } = useUserSettings(user?.uid)
  const { locale } = useI18n()

  const copy = pageCopy[locale]
  const currency = settings.defaultCurrency || 'BRL'
  const [search, setSearch] = useState('')

  const filteredProducts = useMemo(() => {
    const term = search.trim().toLowerCase()

    return products.filter((product) => {
      if (!term) return true

      const haystack = [product.name, product.sku, product.category, product.supplier]
        .join(' ')
        .toLowerCase()

      return haystack.includes(term)
    })
  }, [products, search])

  const stockMetrics = useMemo(() => {
    const totalItems = filteredProducts.reduce(
      (acc, product) => acc + Number(product.stock || 0),
      0,
    )

    const totalStockValue = filteredProducts.reduce(
      (acc, product) =>
        acc + Number(product.stock || 0) * Number(product.salePrice || 0),
      0,
    )

    const averageItemValue = totalItems > 0 ? totalStockValue / totalItems : 0
    const previous = getPreviousTotals(filteredProducts, movements)

    return {
      totalItems,
      totalStockValue,
      averageItemValue,
      itemsDelta: getDeltaPercentage(totalItems, previous.previousItems),
      valueDelta: getDeltaPercentage(totalStockValue, previous.previousValue),
    }
  }, [filteredProducts, movements])

  const stockByCategory = useMemo(() => {
    const accumulator = new Map<string, number>()

    for (const product of filteredProducts) {
      const category = product.category?.trim() || copy.uncategorized
      const current = accumulator.get(category) || 0
      accumulator.set(category, current + Number(product.stock || 0))
    }

    return Array.from(accumulator.entries())
      .map(([name, quantity], index) => ({
        name,
        quantity,
        fill: categoryPalette[index % categoryPalette.length],
      }))
      .sort((a, b) => b.quantity - a.quantity)
  }, [filteredProducts, copy.uncategorized])

  if (productsLoading) {
    return (
      <div className="rounded-[28px] border border-slate-200 bg-white p-6 text-sm text-slate-500 shadow-sm dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
        {copy.loading}
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <section className="rounded-[28px] border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="border-b border-slate-200 px-6 py-5 dark:border-slate-800">
          <div className="relative max-w-xl">
            <Search
              size={18}
              className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder={copy.searchPlaceholder}
              className="h-12 w-full rounded-2xl border border-slate-200 bg-white py-3 pl-11 pr-4 text-sm text-slate-700 outline-none transition focus:border-blue-400 focus:ring-4 focus:ring-blue-100 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200 dark:focus:border-blue-600 dark:focus:ring-blue-950/50"
            />
          </div>
        </div>

        <div className="px-6 py-6">
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            {copy.title}
          </h1>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
            {copy.description}
          </p>

          <div className="mt-6 grid gap-4 xl:grid-cols-3">
            <MetricCard
              title={copy.totalItems}
              value={String(stockMetrics.totalItems)}
              delta={stockMetrics.itemsDelta}
              deltaLabel={copy.totalItemsDelta}
              icon={<Box size={20} />}
            />

            <MetricCard
              title={copy.totalStockValue}
              value={formatCurrency(stockMetrics.totalStockValue, currency)}
              delta={stockMetrics.valueDelta}
              deltaLabel={copy.totalItemsDelta}
              icon={<TrendingUp size={20} />}
            />

            <MetricCard
              title={copy.averageItemValue}
              value={formatCurrency(stockMetrics.averageItemValue, currency)}
              delta={null}
              deltaLabel={copy.noDelta}
              icon={<span className="text-xl font-semibold">—</span>}
            />
          </div>

          <section className="mt-6 rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="mb-5">
              <h2 className="text-[2rem] font-bold tracking-tight text-slate-900 dark:text-slate-100">
                {copy.stockByCategory}
              </h2>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                {copy.stockByCategoryDescription}
              </p>
            </div>

            <div className="h-[300px] w-full">
              {stockByCategory.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={stockByCategory}
                    margin={{ top: 8, right: 10, left: -20, bottom: 0 }}
                  >
                    <CartesianGrid
                      strokeDasharray="4 4"
                      vertical
                      stroke="#E2E8F0"
                      strokeOpacity={0.8}
                    />
                    <XAxis
                      dataKey="name"
                      tickLine={false}
                      axisLine={{ stroke: '#94A3B8' }}
                      tick={{ fill: '#64748B', fontSize: 13 }}
                    />
                    <YAxis
                      tickLine={false}
                      axisLine={{ stroke: '#94A3B8' }}
                      tick={{ fill: '#64748B', fontSize: 13 }}
                      allowDecimals={false}
                    />
                    <Tooltip
                      cursor={{ fill: 'rgba(148, 163, 184, 0.08)' }}
                      contentStyle={{
                        borderRadius: 16,
                        border: '1px solid #E2E8F0',
                        boxShadow: '0 10px 30px rgba(15, 23, 42, 0.08)',
                      }}
                      formatter={(value: number) => [
                        `${value} ${copy.itemMetricLabel}`,
                        copy.totalItems,
                      ]}
                    />
                    <Bar dataKey="quantity" radius={[6, 6, 0, 0]}>
                      {stockByCategory.map((entry) => (
                        <Cell key={entry.name} fill={entry.fill} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex h-full items-center justify-center rounded-3xl border border-dashed border-slate-300 bg-slate-50 text-sm text-slate-500 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-400">
                  {copy.noChartData}
                </div>
              )}
            </div>
          </section>

          <section className="mt-6 overflow-hidden rounded-[28px] border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="border-b border-slate-200 px-6 py-5 dark:border-slate-800">
              <h2 className="text-[2rem] font-bold tracking-tight text-slate-900 dark:text-slate-100">
                {copy.productBreakdown}
              </h2>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                {copy.productBreakdownDescription}
              </p>
            </div>

            <StockTable products={filteredProducts} />
          </section>
        </div>
      </section>
    </div>
  )
}

type MetricCardProps = {
  title: string
  value: string
  delta: number | null
  deltaLabel: string
  icon: ReactNode
}

function MetricCard({
  title,
  value,
  delta,
  deltaLabel,
  icon,
}: MetricCardProps) {
  const isPositive = typeof delta === 'number' && delta >= 0

  return (
    <div className="rounded-[24px] border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
            {title}
          </p>

          <p className="mt-2 text-[2.1rem] font-bold tracking-tight text-slate-900 dark:text-slate-100">
            {value}
          </p>

          {typeof delta === 'number' ? (
            <div
              className={`mt-3 flex items-center gap-1 text-sm font-semibold ${
                isPositive
                  ? 'text-emerald-600 dark:text-emerald-400'
                  : 'text-rose-600 dark:text-rose-400'
              }`}
            >
              {isPositive ? <TrendingUp size={16} /> : <TrendingDown size={16} />}
              <span>{Math.abs(delta).toFixed(0)}%</span>
              <span className="font-medium">{deltaLabel}</span>
            </div>
          ) : (
            <div className="mt-3 text-sm font-medium text-slate-400 dark:text-slate-500">
              {deltaLabel}
            </div>
          )}
        </div>

        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-blue-600 dark:bg-slate-800 dark:text-blue-400">
          {icon}
        </div>
      </div>
    </div>
  )
}