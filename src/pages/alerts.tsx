import {
  AlertTriangle,
  ArrowRight,
  Box,
  Search,
  TriangleAlert,
  XCircle,
} from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useI18n } from '../components/providers/I18nProvider'
import { useToast } from '../components/providers/ToastProvider'
import { useAuthUser } from '../hooks/useAuthUser'
import { useUserProducts } from '../hooks/useUserProducts'
import { useUserSettings } from '../hooks/useUserSettings'
import {
  buildStockAlertKey,
  markStockAlertsAsSeen,
} from '../services/settings'
import type { Product } from '../types/product'
import ProductStatusBadge from '../components/products/ProductStatusBadge'

const pageCopy = {
  pt: {
    title: 'Alertas de Estoque',
    description: 'Produtos que necessitam atenção imediata',
    outOfStock: 'Sem Estoque',
    lowStock: 'Estoque Baixo',
    totalAlerts: 'Total de Alertas',
    urgentBannerTitle: 'Atenção:',
    urgentBannerOut: 'produto(s) sem estoque',
    urgentBannerText:
      'Estes produtos não podem ser vendidos e podem resultar em perda de oportunidades de venda. Recomendamos reposição imediata.',
    replenishNow: 'Repor Agora',
    outTableTitle: 'Produtos Sem Estoque',
    outTableSubtitle: 'Prioridade máxima de reposição',
    lowTableTitle: 'Produtos com Estoque Baixo',
    lowTableSubtitle: 'Produtos abaixo do estoque mínimo recomendado',
    product: 'Produto',
    sku: 'SKU',
    category: 'Categoria',
    supplier: 'Fornecedor',
    minStock: 'Estoque Mínimo',
    current: 'Atual',
    minimum: 'Mínimo',
    difference: 'Diferença',
    status: 'Status',
    action: 'Ação',
    registerEntry: 'Registrar entrada',
    searchPlaceholder: 'Buscar por produto, SKU ou categoria...',
    noOutOfStock: 'Nenhum produto sem estoque.',
    noLowStock: 'Nenhum produto com estoque baixo.',
    noCategory: 'Sem categoria',
    noSupplier: 'Sem fornecedor',
    units: 'un.',
    alertsReadSuccess: 'Alertas marcados como visualizados.',
    alertsReadError: 'Erro ao atualizar leitura dos alertas.',
  },
  en: {
    title: 'Stock Alerts',
    description: 'Products that need immediate attention',
    outOfStock: 'Out of Stock',
    lowStock: 'Low Stock',
    totalAlerts: 'Total Alerts',
    urgentBannerTitle: 'Attention:',
    urgentBannerOut: 'out-of-stock product(s)',
    urgentBannerText:
      'These products cannot be sold and may result in lost sales opportunities. Immediate replenishment is recommended.',
    replenishNow: 'Replenish Now',
    outTableTitle: 'Out-of-Stock Products',
    outTableSubtitle: 'Highest replenishment priority',
    lowTableTitle: 'Low Stock Products',
    lowTableSubtitle: 'Products below recommended minimum stock',
    product: 'Product',
    sku: 'SKU',
    category: 'Category',
    supplier: 'Supplier',
    minStock: 'Minimum Stock',
    current: 'Current',
    minimum: 'Minimum',
    difference: 'Difference',
    status: 'Status',
    action: 'Action',
    registerEntry: 'Register entry',
    searchPlaceholder: 'Search by product, SKU or category...',
    noOutOfStock: 'No out-of-stock products.',
    noLowStock: 'No low-stock products.',
    noCategory: 'No category',
    noSupplier: 'No supplier',
    units: 'units',
    alertsReadSuccess: 'Alerts marked as viewed.',
    alertsReadError: 'Error updating alert reading state.',
  },
  fr: {
    title: 'Alertes de Stock',
    description: 'Produits nécessitant une attention immédiate',
    outOfStock: 'Rupture',
    lowStock: 'Stock Faible',
    totalAlerts: 'Total des Alertes',
    urgentBannerTitle: 'Attention :',
    urgentBannerOut: 'produit(s) en rupture',
    urgentBannerText:
      'Ces produits ne peuvent pas être vendus et peuvent entraîner une perte d’opportunités commerciales. Réapprovisionnement immédiat recommandé.',
    replenishNow: 'Réapprovisionner',
    outTableTitle: 'Produits en Rupture',
    outTableSubtitle: 'Priorité maximale de réapprovisionnement',
    lowTableTitle: 'Produits avec Stock Faible',
    lowTableSubtitle: 'Produits en dessous du stock minimum recommandé',
    product: 'Produit',
    sku: 'SKU',
    category: 'Catégorie',
    supplier: 'Fournisseur',
    minStock: 'Stock Minimum',
    current: 'Actuel',
    minimum: 'Minimum',
    difference: 'Écart',
    status: 'Statut',
    action: 'Action',
    registerEntry: 'Enregistrer entrée',
    searchPlaceholder: 'Rechercher par produit, SKU ou catégorie...',
    noOutOfStock: 'Aucun produit en rupture.',
    noLowStock: 'Aucun produit avec stock faible.',
    noCategory: 'Sans catégorie',
    noSupplier: 'Sans fournisseur',
    units: 'u.',
    alertsReadSuccess: 'Alertes marquées comme vues.',
    alertsReadError: 'Erreur lors de la mise à jour des alertes.',
  },
  es: {
    title: 'Alertas de Stock',
    description: 'Productos que requieren atención inmediata',
    outOfStock: 'Sin Stock',
    lowStock: 'Stock Bajo',
    totalAlerts: 'Total de Alertas',
    urgentBannerTitle: 'Atención:',
    urgentBannerOut: 'producto(s) sin stock',
    urgentBannerText:
      'Estos productos no pueden venderse y pueden generar pérdida de oportunidades comerciales. Se recomienda reposición inmediata.',
    replenishNow: 'Reponer Ahora',
    outTableTitle: 'Productos Sin Stock',
    outTableSubtitle: 'Máxima prioridad de reposición',
    lowTableTitle: 'Productos con Stock Bajo',
    lowTableSubtitle: 'Productos por debajo del stock mínimo recomendado',
    product: 'Producto',
    sku: 'SKU',
    category: 'Categoría',
    supplier: 'Proveedor',
    minStock: 'Stock Mínimo',
    current: 'Actual',
    minimum: 'Mínimo',
    difference: 'Diferencia',
    status: 'Estado',
    action: 'Acción',
    registerEntry: 'Registrar entrada',
    searchPlaceholder: 'Buscar por producto, SKU o categoría...',
    noOutOfStock: 'No hay productos sin stock.',
    noLowStock: 'No hay productos con stock bajo.',
    noCategory: 'Sin categoría',
    noSupplier: 'Sin proveedor',
    units: 'un.',
    alertsReadSuccess: 'Alertas marcadas como vistas.',
    alertsReadError: 'Error al actualizar la lectura de alertas.',
  },
} as const

function AlertsSummaryCard({
  title,
  value,
  tone,
  icon,
}: {
  title: string
  value: number
  tone: 'danger' | 'warning' | 'neutral'
  icon: React.ReactNode
}) {
  const toneClassMap = {
    danger:
      'border-rose-200 bg-white dark:border-rose-900/40 dark:bg-slate-900',
    warning:
      'border-amber-200 bg-white dark:border-amber-900/40 dark:bg-slate-900',
    neutral:
      'border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900',
  }

  const iconClassMap = {
    danger:
      'bg-rose-50 text-rose-600 dark:bg-rose-950/30 dark:text-rose-400',
    warning:
      'bg-amber-50 text-amber-600 dark:bg-amber-950/30 dark:text-amber-400',
    neutral:
      'bg-blue-50 text-blue-600 dark:bg-blue-950/30 dark:text-blue-400',
  }

  return (
    <div className={`rounded-[24px] border p-5 shadow-sm ${toneClassMap[tone]}`}>
      <div className="flex items-center gap-4">
        <div className={`flex h-11 w-11 items-center justify-center rounded-2xl ${iconClassMap[tone]}`}>
          {icon}
        </div>

        <div>
          <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
            {title}
          </p>
          <p className="mt-1 text-4xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            {value}
          </p>
        </div>
      </div>
    </div>
  )
}

function AlertsSection({
  title,
  subtitle,
  tone,
  children,
}: {
  title: string
  subtitle: string
  tone: 'danger' | 'warning'
  children: React.ReactNode
}) {
  const toneClasses =
    tone === 'danger'
      ? 'border-rose-200 dark:border-rose-900/30'
      : 'border-amber-200 dark:border-amber-900/30'

  const headerClasses =
    tone === 'danger'
      ? 'bg-rose-50/60 dark:bg-rose-950/10'
      : 'bg-amber-50/60 dark:bg-amber-950/10'

  const iconTone =
    tone === 'danger'
      ? 'text-rose-600 dark:text-rose-400'
      : 'text-amber-600 dark:text-amber-400'

  return (
    <section className={`overflow-hidden rounded-[24px] border bg-white shadow-sm dark:bg-slate-900 ${toneClasses}`}>
      <div className={`border-b border-inherit px-6 py-5 ${headerClasses}`}>
        <div className="flex items-center gap-3">
          <span className={iconTone}>
            {tone === 'danger' ? <XCircle size={18} /> : <TriangleAlert size={18} />}
          </span>

          <div>
            <h2 className="text-[1.9rem] font-bold tracking-tight text-slate-900 dark:text-slate-100">
              {title}
            </h2>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              {subtitle}
            </p>
          </div>
        </div>
      </div>

      {children}
    </section>
  )
}

function EmptyState({ text }: { text: string }) {
  return (
    <div className="px-6 py-8 text-sm text-slate-500 dark:text-slate-400">
      {text}
    </div>
  )
}

function OutOfStockTable({
  products,
  copy,
  onRegisterEntry,
}: {
  products: Product[]
  copy: (typeof pageCopy)['pt']
  onRegisterEntry: (productId: string) => void
}) {
  if (products.length === 0) return <EmptyState text={copy.noOutOfStock} />

  return (
    <div className="overflow-x-auto">
      <table className="min-w-[1120px] w-full">
        <thead>
          <tr className="border-b border-slate-200 bg-slate-50/90 dark:border-slate-800 dark:bg-slate-950/80">
            <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400">
              {copy.product}
            </th>
            <th className="px-4 py-4 text-left text-xs font-semibold uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400">
              {copy.sku}
            </th>
            <th className="px-4 py-4 text-left text-xs font-semibold uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400">
              {copy.category}
            </th>
            <th className="px-4 py-4 text-left text-xs font-semibold uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400">
              {copy.supplier}
            </th>
            <th className="px-4 py-4 text-left text-xs font-semibold uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400">
              {copy.minStock}
            </th>
            <th className="px-4 py-4 text-left text-xs font-semibold uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400">
              {copy.status}
            </th>
            <th className="px-4 py-4 text-left text-xs font-semibold uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400">
              {copy.action}
            </th>
          </tr>
        </thead>

        <tbody>
          {products.map((product) => (
            <tr
              key={product.id}
              className="border-b border-slate-200 bg-white transition-colors hover:bg-slate-50/70 dark:border-slate-800 dark:bg-slate-900 dark:hover:bg-slate-800/40"
            >
              <td className="px-6 py-5 text-[1.02rem] font-semibold text-slate-900 dark:text-slate-100">
                {product.name}
              </td>
              <td className="px-4 py-5 text-sm font-medium text-slate-600 dark:text-slate-300">
                {product.sku}
              </td>
              <td className="px-4 py-5 text-sm text-slate-700 dark:text-slate-300">
                {product.category || copy.noCategory}
              </td>
              <td className="px-4 py-5 text-sm text-slate-700 dark:text-slate-300">
                {product.supplier || copy.noSupplier}
              </td>
              <td className="px-4 py-5 text-sm font-medium text-slate-900 dark:text-slate-100">
                {product.minStock} {copy.units}
              </td>
              <td className="px-4 py-5">
                <ProductStatusBadge status={product.status} />
              </td>
              <td className="px-4 py-5">
                <button
                  type="button"
                  onClick={() => onRegisterEntry(product.id)}
                  className="text-sm font-semibold text-blue-600 transition hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300"
                >
                  {copy.registerEntry}
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function LowStockTable({
  products,
  copy,
  onRegisterEntry,
}: {
  products: Product[]
  copy: (typeof pageCopy)['pt']
  onRegisterEntry: (productId: string) => void
}) {
  if (products.length === 0) return <EmptyState text={copy.noLowStock} />

  return (
    <div className="overflow-x-auto">
      <table className="min-w-[1180px] w-full">
        <thead>
          <tr className="border-b border-slate-200 bg-slate-50/90 dark:border-slate-800 dark:bg-slate-950/80">
            <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400">
              {copy.product}
            </th>
            <th className="px-4 py-4 text-left text-xs font-semibold uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400">
              {copy.sku}
            </th>
            <th className="px-4 py-4 text-left text-xs font-semibold uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400">
              {copy.category}
            </th>
            <th className="px-4 py-4 text-left text-xs font-semibold uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400">
              {copy.current}
            </th>
            <th className="px-4 py-4 text-left text-xs font-semibold uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400">
              {copy.minimum}
            </th>
            <th className="px-4 py-4 text-left text-xs font-semibold uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400">
              {copy.difference}
            </th>
            <th className="px-4 py-4 text-left text-xs font-semibold uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400">
              {copy.status}
            </th>
            <th className="px-4 py-4 text-left text-xs font-semibold uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400">
              {copy.action}
            </th>
          </tr>
        </thead>

        <tbody>
          {products.map((product) => {
            const deficit = Number(product.stock || 0) - Number(product.minStock || 0)

            return (
              <tr
                key={product.id}
                className="border-b border-slate-200 bg-white transition-colors hover:bg-slate-50/70 dark:border-slate-800 dark:bg-slate-900 dark:hover:bg-slate-800/40"
              >
                <td className="px-6 py-5 text-[1.02rem] font-semibold text-slate-900 dark:text-slate-100">
                  {product.name}
                </td>
                <td className="px-4 py-5 text-sm font-medium text-slate-600 dark:text-slate-300">
                  {product.sku}
                </td>
                <td className="px-4 py-5 text-sm text-slate-700 dark:text-slate-300">
                  {product.category || copy.noCategory}
                </td>
                <td className="px-4 py-5 text-[1.02rem] font-semibold text-amber-600 dark:text-amber-400">
                  {product.stock} {copy.units}
                </td>
                <td className="px-4 py-5 text-sm font-medium text-slate-900 dark:text-slate-100">
                  {product.minStock} {copy.units}
                </td>
                <td className="px-4 py-5 text-[1.02rem] font-semibold text-rose-600 dark:text-rose-400">
                  {deficit > 0 ? `+${deficit}` : `${deficit}`} {copy.units}
                </td>
                <td className="px-4 py-5">
                  <ProductStatusBadge status={product.status} />
                </td>
                <td className="px-4 py-5">
                  <button
                    type="button"
                    onClick={() => onRegisterEntry(product.id)}
                    className="text-sm font-semibold text-blue-600 transition hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300"
                  >
                    {copy.registerEntry}
                  </button>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}

export default function Alerts() {
  const navigate = useNavigate()
  const { user } = useAuthUser()
  const { products } = useUserProducts(user?.uid)
  const { settings } = useUserSettings(user?.uid)
  const { locale } = useI18n()
  const { showToast } = useToast()
  const copy = pageCopy[locale]

  const [search, setSearch] = useState('')

  const filteredProducts = useMemo(() => {
    const term = search.trim().toLowerCase()

    return products.filter((product) => {
      const isAlert =
        product.status === 'low_stock' || product.status === 'out_of_stock'

      if (!isAlert) return false
      if (!term) return true

      const haystack = [product.name, product.sku, product.category, product.supplier]
        .join(' ')
        .toLowerCase()

      return haystack.includes(term)
    })
  }, [products, search])

  const outOfStockProducts = useMemo(() => {
    return filteredProducts
      .filter((product) => product.status === 'out_of_stock')
      .sort((a, b) => Number(a.minStock || 0) - Number(b.minStock || 0))
  }, [filteredProducts])

  const lowStockProducts = useMemo(() => {
    return filteredProducts
      .filter((product) => product.status === 'low_stock')
      .sort(
        (a, b) =>
          Number(a.stock || 0) -
          Number(a.minStock || 0) -
          (Number(b.stock || 0) - Number(b.minStock || 0)),
      )
  }, [filteredProducts])

  const totalAlerts = outOfStockProducts.length + lowStockProducts.length

  const alertKeys = useMemo(
    () =>
      [...outOfStockProducts, ...lowStockProducts].map((product) =>
        buildStockAlertKey({
          productId: product.id,
          status: product.status,
          stock: Number(product.stock || 0),
          minStock: Number(product.minStock || 0),
        }),
      ),
    [outOfStockProducts, lowStockProducts],
  )

  useEffect(() => {
    async function syncSeenAlerts() {
      if (!user || alertKeys.length === 0) return

      const seenSet = new Set(settings.seenStockAlertKeys || [])
      const pendingKeys = alertKeys.filter((key) => !seenSet.has(key))

      if (pendingKeys.length === 0) return

      try {
        await markStockAlertsAsSeen(user.uid, pendingKeys, settings)
      } catch {
        showToast({
          kind: 'error',
          title: copy.alertsReadError,
        })
      }
    }

    void syncSeenAlerts()
  }, [user, alertKeys, settings, copy.alertsReadError, showToast])

  function handleRegisterEntry(productId: string) {
    navigate(`/movements/new?type=entry&reason=purchase&productId=${productId}`)
  }

  function handleReplenishNow() {
    const firstCritical = outOfStockProducts[0] || lowStockProducts[0]
    if (!firstCritical) return
    handleRegisterEntry(firstCritical.id)
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
          {copy.title}
        </h1>
        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
          {copy.description}
        </p>
      </div>

      <div className="relative max-w-xl">
        <Search
          size={18}
          className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
        />
        <input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder={copy.searchPlaceholder}
          className="h-12 w-full rounded-2xl border border-slate-200 bg-white py-3 pl-11 pr-4 text-sm text-slate-700 outline-none transition focus:border-blue-400 focus:ring-4 focus:ring-blue-100 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200 dark:focus:border-blue-600 dark:focus:ring-blue-950/40"
        />
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        <AlertsSummaryCard
          title={copy.outOfStock}
          value={outOfStockProducts.length}
          tone="danger"
          icon={<XCircle size={20} />}
        />
        <AlertsSummaryCard
          title={copy.lowStock}
          value={lowStockProducts.length}
          tone="warning"
          icon={<TriangleAlert size={20} />}
        />
        <AlertsSummaryCard
          title={copy.totalAlerts}
          value={totalAlerts}
          tone="neutral"
          icon={<Box size={20} />}
        />
      </div>

      {outOfStockProducts.length > 0 ? (
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-[24px] border border-rose-200 bg-rose-50/60 px-5 py-4 dark:border-rose-900/30 dark:bg-rose-950/10">
          <div className="flex items-start gap-3">
            <span className="mt-0.5 text-rose-600 dark:text-rose-400">
              <AlertTriangle size={18} />
            </span>

            <div>
              <p className="font-semibold text-rose-700 dark:text-rose-300">
                {copy.urgentBannerTitle} {outOfStockProducts.length} {copy.urgentBannerOut}
              </p>
              <p className="mt-1 text-sm text-rose-700/90 dark:text-rose-300/90">
                {copy.urgentBannerText}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleReplenishNow}
            className="inline-flex h-11 items-center gap-2 rounded-2xl bg-rose-600 px-5 text-sm font-semibold text-white transition hover:bg-rose-700"
          >
            {copy.replenishNow}
            <ArrowRight size={16} />
          </button>
        </div>
      ) : null}

      <AlertsSection
        title={`${copy.outTableTitle} (${outOfStockProducts.length})`}
        subtitle={copy.outTableSubtitle}
        tone="danger"
      >
        <OutOfStockTable
          products={outOfStockProducts}
          copy={copy}
          onRegisterEntry={handleRegisterEntry}
        />
      </AlertsSection>

      <AlertsSection
        title={`${copy.lowTableTitle} (${lowStockProducts.length})`}
        subtitle={copy.lowTableSubtitle}
        tone="warning"
      >
        <LowStockTable
          products={lowStockProducts}
          copy={copy}
          onRegisterEntry={handleRegisterEntry}
        />
      </AlertsSection>
    </div>
  )
}