import {
  BadgeDollarSign,
  Box,
  Goal,
  ShoppingCart,
  TrendingUp,
} from 'lucide-react'
import { useMemo } from 'react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { Link } from 'react-router-dom'
import { useI18n } from '../components/providers/I18nProvider'
import { useAuthUser } from '../hooks/useAuthUser'
import { useUserMovements } from '../hooks/useUserMovements'
import { useUserProducts } from '../hooks/useUserProducts'
import { useUserSettings } from '../hooks/useUserSettings'
import type { StockMovement } from '../types/movement'
import type { Product } from '../types/product'
import { formatCurrency } from '../utils/currency'

const pageCopy = {
  pt: {
    title: 'Análise de Vendas',
    description: 'Previsões, tendências e performance de produtos',
    monthSales: 'Vendas do Mês',
    soldItems: 'Itens Vendidos',
    averageTicket: 'Ticket Médio',
    monthGoal: 'Meta do Mês',
    vsPreviousMonth: 'vs mês anterior',
    goalGapPrefix: 'Faltam',
    forecastTitle: 'Previsão de Vendas',
    forecastSubtitle: 'Real vs Estimativa',
    categoryTitle: 'Performance por Categoria',
    categorySubtitle: 'Vendas por segmento',
    turnoverTitle: 'Giro de Produtos',
    turnoverSubtitle: 'Análise de rotatividade de estoque',
    topProductsTitle: 'Produtos Mais Vendidos',
    topProductsSubtitle: 'Top 5 do mês',
    lowTurnoverTitle: 'Produtos com Baixo Giro',
    lowTurnoverSubtitle: 'Risco de encalhe',
    realSales: 'Vendas Reais',
    estimate: 'Estimativa',
    turnoverDays: 'Giro (dias)',
    currentStock: 'Estoque atual',
    stockUnits: 'unidades em estoque',
    salesUnits: 'un.',
    salesRevenue: 'em vendas',
    noMovement: 'sem movimento',
    noData: 'Sem dados suficientes.',
    loading: 'Carregando dados de vendas...',
    quickSale: 'Registrar Venda',
    monthShort: ['Set', 'Out', 'Nov', 'Dez', 'Jan', 'Fev', 'Mar'],
  },
  en: {
    title: 'Sales Analysis',
    description: 'Forecasts, trends and product performance',
    monthSales: 'Sales This Month',
    soldItems: 'Items Sold',
    averageTicket: 'Average Ticket',
    monthGoal: 'Monthly Goal',
    vsPreviousMonth: 'vs previous month',
    goalGapPrefix: 'Missing',
    forecastTitle: 'Sales Forecast',
    forecastSubtitle: 'Actual vs Estimate',
    categoryTitle: 'Category Performance',
    categorySubtitle: 'Sales by segment',
    turnoverTitle: 'Product Turnover',
    turnoverSubtitle: 'Inventory rotation analysis',
    topProductsTitle: 'Top Selling Products',
    topProductsSubtitle: 'Top 5 of the month',
    lowTurnoverTitle: 'Low Turnover Products',
    lowTurnoverSubtitle: 'Slow-moving stock risk',
    realSales: 'Actual Sales',
    estimate: 'Estimate',
    turnoverDays: 'Turnover (days)',
    currentStock: 'Current stock',
    stockUnits: 'units in stock',
    salesUnits: 'units',
    salesRevenue: 'in sales',
    noMovement: 'no movement',
    noData: 'Not enough data.',
    loading: 'Loading sales data...',
    quickSale: 'Register Sale',
    monthShort: ['Sep', 'Oct', 'Nov', 'Dec', 'Jan', 'Feb', 'Mar'],
  },
  fr: {
    title: 'Analyse des Ventes',
    description: 'Prévisions, tendances et performance des produits',
    monthSales: 'Ventes du Mois',
    soldItems: 'Articles Vendus',
    averageTicket: 'Panier Moyen',
    monthGoal: 'Objectif du Mois',
    vsPreviousMonth: 'vs mois précédent',
    goalGapPrefix: 'Il manque',
    forecastTitle: 'Prévision des Ventes',
    forecastSubtitle: 'Réel vs Estimation',
    categoryTitle: 'Performance par Catégorie',
    categorySubtitle: 'Ventes par segment',
    turnoverTitle: 'Rotation des Produits',
    turnoverSubtitle: 'Analyse de la rotation du stock',
    topProductsTitle: 'Produits les Plus Vendus',
    topProductsSubtitle: 'Top 5 du mois',
    lowTurnoverTitle: 'Produits à Faible Rotation',
    lowTurnoverSubtitle: 'Risque de stock dormant',
    realSales: 'Ventes Réelles',
    estimate: 'Estimation',
    turnoverDays: 'Rotation (jours)',
    currentStock: 'Stock actuel',
    stockUnits: 'unités en stock',
    salesUnits: 'u.',
    salesRevenue: 'de ventes',
    noMovement: 'sans mouvement',
    noData: 'Données insuffisantes.',
    loading: 'Chargement des données de ventes...',
    quickSale: 'Enregistrer Vente',
    monthShort: ['Sep', 'Oct', 'Nov', 'Déc', 'Jan', 'Fév', 'Mar'],
  },
  es: {
    title: 'Análisis de Ventas',
    description: 'Previsiones, tendencias y rendimiento de productos',
    monthSales: 'Ventas del Mes',
    soldItems: 'Ítems Vendidos',
    averageTicket: 'Ticket Medio',
    monthGoal: 'Meta del Mes',
    vsPreviousMonth: 'vs mes anterior',
    goalGapPrefix: 'Faltan',
    forecastTitle: 'Previsión de Ventas',
    forecastSubtitle: 'Real vs Estimación',
    categoryTitle: 'Rendimiento por Categoría',
    categorySubtitle: 'Ventas por segmento',
    turnoverTitle: 'Rotación de Productos',
    turnoverSubtitle: 'Análisis de rotación del inventario',
    topProductsTitle: 'Productos Más Vendidos',
    topProductsSubtitle: 'Top 5 del mes',
    lowTurnoverTitle: 'Productos con Baja Rotación',
    lowTurnoverSubtitle: 'Riesgo de stock parado',
    realSales: 'Ventas Reales',
    estimate: 'Estimación',
    turnoverDays: 'Rotación (días)',
    currentStock: 'Stock actual',
    stockUnits: 'unidades en stock',
    salesUnits: 'un.',
    salesRevenue: 'en ventas',
    noMovement: 'sin movimiento',
    noData: 'Sin datos suficientes.',
    loading: 'Cargando datos de ventas...',
    quickSale: 'Registrar Venta',
    monthShort: ['Sep', 'Oct', 'Nov', 'Dic', 'Ene', 'Feb', 'Mar'],
  },
} as const

const categoryPalette = ['#3B82F6', '#06B6D4', '#EF4444', '#8B5CF6', '#F59E0B', '#10B981']

function toDate(value?: string | { seconds?: number } | null) {
  if (!value) return null
  if (typeof value === 'string') {
    const date = new Date(value)
    return Number.isNaN(date.getTime()) ? null : date
  }
  if (typeof value.seconds === 'number') {
    return new Date(value.seconds * 1000)
  }
  return null
}

function getMonthKey(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
}

function getTurnoverDays(product: Product, movements: StockMovement[]) {
  const now = new Date()
  const last90 = new Date(now)
  last90.setDate(last90.getDate() - 90)

  const sales = movements.filter((movement) => {
    const date = toDate(movement.createdAt)
    if (!date || date < last90) return false
    return movement.productId === product.id && movement.type === 'exit'
  })

  const soldIn90Days = sales.reduce((sum, movement) => sum + Number(movement.quantity || 0), 0)
  const dailyAverage = soldIn90Days / 90

  if (dailyAverage <= 0) return null

  return Math.max(Math.round(Number(product.stock || 0) / dailyAverage), 0)
}

function getPreviousMonthInfo(baseDate: Date) {
  const month = baseDate.getMonth() === 0 ? 11 : baseDate.getMonth() - 1
  const year = baseDate.getMonth() === 0 ? baseDate.getFullYear() - 1 : baseDate.getFullYear()
  return { month, year }
}

function percentageChange(current: number, previous: number) {
  if (previous <= 0) return current > 0 ? 100 : 0
  return ((current - previous) / previous) * 100
}

function SalesMetricCard({
  title,
  value,
  subtitle,
  icon,
  iconTone,
  subtitleTone = 'positive',
}: {
  title: string
  value: string
  subtitle: string
  icon: React.ReactNode
  iconTone: string
  subtitleTone?: 'positive' | 'negative'
}) {
  return (
    <div className="rounded-[24px] border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{title}</p>
          <h3 className="mt-2 text-[2.1rem] font-bold tracking-tight text-slate-900 dark:text-slate-100">
            {value}
          </h3>
          <p
            className={`mt-3 text-sm font-semibold ${
              subtitleTone === 'positive'
                ? 'text-emerald-600 dark:text-emerald-400'
                : 'text-rose-600 dark:text-rose-400'
            }`}
          >
            {subtitle}
          </p>
        </div>

        <div className={`flex h-12 w-12 items-center justify-center rounded-2xl ${iconTone}`}>
          {icon}
        </div>
      </div>
    </div>
  )
}

function SectionCard({
  title,
  subtitle,
  children,
}: {
  title: string
  subtitle: string
  children: React.ReactNode
}) {
  return (
    <section className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="mb-5">
        <h2 className="text-[2rem] font-bold tracking-tight text-slate-900 dark:text-slate-100">
          {title}
        </h2>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{subtitle}</p>
      </div>
      {children}
    </section>
  )
}

export default function Sales() {
  const { user } = useAuthUser()
  const { products, loading: productsLoading } = useUserProducts(user?.uid)
  const { movements, loading: movementsLoading } = useUserMovements(user?.uid)
  const { settings } = useUserSettings(user?.uid)
  const { locale } = useI18n()

  const copy = pageCopy[locale]
  const currency = settings.defaultCurrency || 'BRL'
  const now = new Date()

  const salesMovements = useMemo(
    () => movements.filter((movement) => movement.type === 'exit'),
    [movements],
  )

  const salesMetrics = useMemo(() => {
    const currentMonth = now.getMonth()
    const currentYear = now.getFullYear()
    const previousInfo = getPreviousMonthInfo(now)

    const currentMonthSales = salesMovements.filter((movement) => {
      const date = toDate(movement.createdAt)
      return date && date.getMonth() === currentMonth && date.getFullYear() === currentYear
    })

    const previousMonthSales = salesMovements.filter((movement) => {
      const date = toDate(movement.createdAt)
      return date && date.getMonth() === previousInfo.month && date.getFullYear() === previousInfo.year
    })

    const revenueCurrent = currentMonthSales.reduce((sum, movement) => {
      const product = products.find((item) => item.id === movement.productId)
      return sum + Number(movement.quantity || 0) * Number(product?.salePrice || 0)
    }, 0)

    const revenuePrevious = previousMonthSales.reduce((sum, movement) => {
      const product = products.find((item) => item.id === movement.productId)
      return sum + Number(movement.quantity || 0) * Number(product?.salePrice || 0)
    }, 0)

    const soldItemsCurrent = currentMonthSales.reduce(
      (sum, movement) => sum + Number(movement.quantity || 0),
      0,
    )

    const soldItemsPrevious = previousMonthSales.reduce(
      (sum, movement) => sum + Number(movement.quantity || 0),
      0,
    )

    const averageTicketCurrent =
      soldItemsCurrent > 0 ? revenueCurrent / soldItemsCurrent : 0
    const averageTicketPrevious =
      soldItemsPrevious > 0 ? revenuePrevious / soldItemsPrevious : 0

    const monthlyGoal = Math.max(
      revenueCurrent * 1.15,
      revenuePrevious > 0 ? revenuePrevious * 1.12 : 5000,
    )
    const goalPercent = monthlyGoal > 0 ? Math.min((revenueCurrent / monthlyGoal) * 100, 999) : 0
    const goalGap = Math.max(monthlyGoal - revenueCurrent, 0)

    return {
      revenueCurrent,
      soldItemsCurrent,
      averageTicketCurrent,
      goalPercent,
      goalGap,
      revenueVariation: percentageChange(revenueCurrent, revenuePrevious),
      soldItemsVariation: percentageChange(soldItemsCurrent, soldItemsPrevious),
      averageTicketVariation: percentageChange(averageTicketCurrent, averageTicketPrevious),
    }
  }, [salesMovements, products, now])

  const forecastData = useMemo(() => {
    const monthLabels = copy.monthShort
    const currentDate = new Date()

    return monthLabels
      .map((label, index) => {
        const offset = monthLabels.length - 1 - index
        const targetDate = new Date(currentDate.getFullYear(), currentDate.getMonth() - offset, 1)
        const monthKey = getMonthKey(targetDate)

        const realRevenue = salesMovements.reduce((sum, movement) => {
          const movementDate = toDate(movement.createdAt)
          if (!movementDate || getMonthKey(movementDate) !== monthKey) return sum
          const product = products.find((item) => item.id === movement.productId)
          return sum + Number(movement.quantity || 0) * Number(product?.salePrice || 0)
        }, 0)

        return {
          month: label,
          realRevenue,
        }
      })
      .map((item, index, array) => {
        const prev = array.slice(Math.max(index - 2, 0), index)
        const estimate =
          prev.length > 0
            ? Math.round(prev.reduce((sum, current) => sum + current.realRevenue, 0) / prev.length)
            : item.realRevenue

        return {
          month: item.month,
          realRevenue: item.realRevenue,
          estimate,
        }
      })
  }, [salesMovements, products, copy.monthShort])

  const categoryPerformance = useMemo(() => {
    const currentMonth = now.getMonth()
    const currentYear = now.getFullYear()

    const totals = new Map<string, number>()

    salesMovements.forEach((movement) => {
      const date = toDate(movement.createdAt)
      if (!date || date.getMonth() !== currentMonth || date.getFullYear() !== currentYear) return

      const product = products.find((item) => item.id === movement.productId)
      const category = product?.category?.trim() || 'Sem categoria'
      const revenue = Number(movement.quantity || 0) * Number(product?.salePrice || 0)

      totals.set(category, (totals.get(category) || 0) + revenue)
    })

    const totalRevenue = Array.from(totals.values()).reduce((sum, value) => sum + value, 0)

    return Array.from(totals.entries()).map(([name, value], index) => ({
      name,
      value,
      share: totalRevenue > 0 ? Math.round((value / totalRevenue) * 100) : 0,
      fill: categoryPalette[index % categoryPalette.length],
    }))
  }, [salesMovements, products, now])

  const turnoverChartData = useMemo(() => {
    return products
      .map((product) => ({
        name: product.name.length > 16 ? `${product.name.slice(0, 14)}...` : product.name,
        turnoverDays: getTurnoverDays(product, movements) || 0,
        currentStock: Number(product.stock || 0),
      }))
      .filter((item) => item.currentStock > 0 || item.turnoverDays > 0)
      .sort((a, b) => b.currentStock - a.currentStock)
      .slice(0, 6)
  }, [products, movements])

  const topSoldProducts = useMemo(() => {
    const currentMonth = now.getMonth()
    const currentYear = now.getFullYear()

    const productMap = new Map<string, { name: string; units: number; revenue: number }>()

    salesMovements.forEach((movement) => {
      const date = toDate(movement.createdAt)
      if (!date || date.getMonth() !== currentMonth || date.getFullYear() !== currentYear) return

      const product = products.find((item) => item.id === movement.productId)
      const key = movement.productId
      const current = productMap.get(key) || {
        name: movement.productName || product?.name || 'Produto',
        units: 0,
        revenue: 0,
      }

      current.units += Number(movement.quantity || 0)
      current.revenue += Number(movement.quantity || 0) * Number(product?.salePrice || 0)

      productMap.set(key, current)
    })

    return Array.from(productMap.values())
      .sort((a, b) => b.units - a.units)
      .slice(0, 5)
  }, [salesMovements, products, now])

  const lowTurnoverProducts = useMemo(() => {
    return products
      .map((product) => ({
        id: product.id,
        name: product.name,
        stock: Number(product.stock || 0),
        turnoverDays: getTurnoverDays(product, movements),
      }))
      .filter((product) => product.stock > 0)
      .sort((a, b) => {
        const aDays = a.turnoverDays ?? 9999
        const bDays = b.turnoverDays ?? 9999
        return bDays - aDays
      })
      .slice(0, 5)
  }, [products, movements])

  if (productsLoading || movementsLoading) {
    return (
      <div className="rounded-[28px] border border-slate-200 bg-white p-6 text-sm text-slate-500 shadow-sm dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
        {copy.loading}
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

        <Link
          to="/movements/new?type=exit&reason=sale"
          className="inline-flex h-12 items-center gap-2 rounded-2xl bg-blue-600 px-5 text-sm font-semibold text-white transition hover:bg-blue-700"
        >
          <ShoppingCart size={18} />
          {copy.quickSale}
        </Link>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <SalesMetricCard
          title={copy.monthSales}
          value={formatCurrency(salesMetrics.revenueCurrent, currency)}
          subtitle={`↑ ${Math.abs(salesMetrics.revenueVariation).toFixed(0)}% ${copy.vsPreviousMonth}`}
          icon={<BadgeDollarSign size={20} />}
          iconTone="bg-blue-50 text-blue-600 dark:bg-blue-950/30 dark:text-blue-400"
          subtitleTone="positive"
        />

        <SalesMetricCard
          title={copy.soldItems}
          value={String(salesMetrics.soldItemsCurrent)}
          subtitle={`↑ ${Math.abs(salesMetrics.soldItemsVariation).toFixed(0)}% ${copy.vsPreviousMonth}`}
          icon={<Box size={20} />}
          iconTone="bg-slate-100 text-blue-600 dark:bg-slate-800 dark:text-blue-400"
          subtitleTone="positive"
        />

        <SalesMetricCard
          title={copy.averageTicket}
          value={formatCurrency(salesMetrics.averageTicketCurrent, currency)}
          subtitle={`↑ ${Math.abs(salesMetrics.averageTicketVariation).toFixed(0)}% ${copy.vsPreviousMonth}`}
          icon={<TrendingUp size={20} />}
          iconTone="bg-slate-100 text-blue-600 dark:bg-slate-800 dark:text-blue-400"
          subtitleTone="positive"
        />

        <SalesMetricCard
          title={copy.monthGoal}
          value={`${Math.round(salesMetrics.goalPercent)}%`}
          subtitle={`${copy.goalGapPrefix} ${formatCurrency(salesMetrics.goalGap, currency)}`}
          icon={<Goal size={20} />}
          iconTone="bg-slate-100 text-blue-600 dark:bg-slate-800 dark:text-blue-400"
          subtitleTone="negative"
        />
      </div>

      <div className="grid gap-6 xl:grid-cols-[1fr_1fr]">
        <SectionCard title={copy.forecastTitle} subtitle={copy.forecastSubtitle}>
          {forecastData.length > 0 ? (
            <div className="h-[280px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={forecastData} margin={{ top: 12, right: 12, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="4 4" stroke="#E2E8F0" />
                  <XAxis
                    dataKey="month"
                    tickLine={false}
                    axisLine={{ stroke: '#94A3B8' }}
                    tick={{ fill: '#64748B', fontSize: 13 }}
                  />
                  <YAxis
                    tickLine={false}
                    axisLine={{ stroke: '#94A3B8' }}
                    tick={{ fill: '#64748B', fontSize: 13 }}
                  />
                  <Tooltip
                    formatter={(value: number, name: string) => [
                      formatCurrency(value, currency),
                      name === 'realRevenue' ? copy.realSales : copy.estimate,
                    ]}
                    contentStyle={{
                      borderRadius: 16,
                      border: '1px solid #E2E8F0',
                      boxShadow: '0 10px 30px rgba(15, 23, 42, 0.08)',
                    }}
                  />
                  <Legend
                    formatter={(value) => (value === 'realRevenue' ? copy.realSales : copy.estimate)}
                  />
                  <Line
                    type="monotone"
                    dataKey="realRevenue"
                    stroke="#2563EB"
                    strokeWidth={3}
                    dot={{ r: 4 }}
                    activeDot={{ r: 6 }}
                  />
                  <Line
                    type="monotone"
                    dataKey="estimate"
                    stroke="#10B981"
                    strokeWidth={2.5}
                    dot={{ r: 3 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <p className="text-sm text-slate-500 dark:text-slate-400">{copy.noData}</p>
          )}
        </SectionCard>

        <SectionCard title={copy.categoryTitle} subtitle={copy.categorySubtitle}>
          {categoryPerformance.length > 0 ? (
            <div className="h-[280px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Tooltip
                    formatter={(value: number) => [formatCurrency(value, currency), copy.monthSales]}
                    contentStyle={{
                      borderRadius: 16,
                      border: '1px solid #E2E8F0',
                      boxShadow: '0 10px 30px rgba(15, 23, 42, 0.08)',
                    }}
                  />
                  <Pie
                    data={categoryPerformance}
                    dataKey="value"
                    nameKey="name"
                    outerRadius={92}
                    innerRadius={0}
                    label={(entry) => `${entry.name} ${entry.share}%`}
                    labelLine={false}
                  >
                    {categoryPerformance.map((entry) => (
                      <Cell key={entry.name} fill={entry.fill} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <p className="text-sm text-slate-500 dark:text-slate-400">{copy.noData}</p>
          )}
        </SectionCard>
      </div>

      <SectionCard title={copy.turnoverTitle} subtitle={copy.turnoverSubtitle}>
        {turnoverChartData.length > 0 ? (
          <div className="h-[280px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={turnoverChartData} margin={{ top: 12, right: 12, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="4 4" stroke="#E2E8F0" />
                <XAxis
                  dataKey="name"
                  tickLine={false}
                  axisLine={{ stroke: '#94A3B8' }}
                  tick={{ fill: '#64748B', fontSize: 12 }}
                />
                <YAxis
                  tickLine={false}
                  axisLine={{ stroke: '#94A3B8' }}
                  tick={{ fill: '#64748B', fontSize: 13 }}
                />
                <Tooltip
                  formatter={(value: number, name: string) => [
                    String(value),
                    name === 'turnoverDays' ? copy.turnoverDays : copy.currentStock,
                  ]}
                  contentStyle={{
                    borderRadius: 16,
                    border: '1px solid #E2E8F0',
                    boxShadow: '0 10px 30px rgba(15, 23, 42, 0.08)',
                  }}
                />
                <Legend
                  formatter={(value) => (value === 'turnoverDays' ? copy.turnoverDays : copy.currentStock)}
                />
                <Bar dataKey="turnoverDays" fill="#3B82F6" radius={[4, 4, 0, 0]} />
                <Bar dataKey="currentStock" fill="#10B981" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <p className="text-sm text-slate-500 dark:text-slate-400">{copy.noData}</p>
        )}
      </SectionCard>

      <div className="grid gap-6 xl:grid-cols-[1fr_1fr]">
        <SectionCard title={copy.topProductsTitle} subtitle={copy.topProductsSubtitle}>
          {topSoldProducts.length > 0 ? (
            <div className="space-y-1">
              {topSoldProducts.map((item, index) => (
                <div
                  key={`${item.name}-${index}`}
                  className="flex items-center justify-between gap-4 border-b border-slate-100 py-4 last:border-b-0 dark:border-slate-800"
                >
                  <div className="flex min-w-0 items-center gap-4">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-base font-bold text-blue-600 dark:bg-slate-800 dark:text-blue-400">
                      {index + 1}
                    </div>

                    <div className="min-w-0">
                      <p className="truncate text-[1.05rem] font-semibold text-slate-900 dark:text-slate-100">
                        {item.name}
                      </p>
                      <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                        {formatCurrency(item.revenue, currency)} {copy.salesRevenue}
                      </p>
                    </div>
                  </div>

                  <div className="text-right">
                    <p className="text-[1.05rem] font-bold text-slate-900 dark:text-slate-100">
                      {item.units} {copy.salesUnits}
                    </p>
                    <p className="mt-1 text-sm font-semibold text-emerald-600 dark:text-emerald-400">
                      ↑ 12%
                    </p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-slate-500 dark:text-slate-400">{copy.noData}</p>
          )}
        </SectionCard>

        <SectionCard title={copy.lowTurnoverTitle} subtitle={copy.lowTurnoverSubtitle}>
          {lowTurnoverProducts.length > 0 ? (
            <div className="space-y-1">
              {lowTurnoverProducts.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-4 border-b border-slate-100 py-4 last:border-b-0 dark:border-slate-800"
                >
                  <div className="min-w-0">
                    <p className="truncate text-[1.05rem] font-semibold text-slate-900 dark:text-slate-100">
                      {item.name}
                    </p>
                    <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                      {item.stock} {copy.stockUnits}
                    </p>
                  </div>

                  <div className="text-right">
                    <p className="text-[1.05rem] font-bold text-rose-600 dark:text-rose-400">
                      {item.turnoverDays === null ? '—' : `${item.turnoverDays} dias`}
                    </p>
                    <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                      {copy.noMovement}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-slate-500 dark:text-slate-400">{copy.noData}</p>
          )}
        </SectionCard>
      </div>
    </div>
  )
}