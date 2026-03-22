import { Minus, TrendingDown, TrendingUp } from 'lucide-react'
import { useMemo } from 'react'
import { useI18n } from '../providers/I18nProvider'
import ProductStatusBadge from '../products/ProductStatusBadge'
import type { StockMovement } from '../../types/movement'
import type { Product } from '../../types/product'
import { useAuthUser } from '../../hooks/useAuthUser'
import { useUserMovements } from '../../hooks/useUserMovements'
import { useUserSettings } from '../../hooks/useUserSettings'
import { formatCurrency } from '../../utils/currency'

const copyMap = {
  pt: {
    product: 'Produto',
    category: 'Categoria',
    quantity: 'Quantidade',
    unitValue: 'Valor Unitário',
    totalValue: 'Valor Total',
    status: 'Status',
    turnover: 'Giro (Estimado)',
    empty: 'Nenhum item encontrado.',
    noCategory: 'Sem categoria',
    units: 'un.',
    min: 'Min',
    days: 'dias',
    noTurnover: 'Sem histórico',
  },
  en: {
    product: 'Product',
    category: 'Category',
    quantity: 'Quantity',
    unitValue: 'Unit Value',
    totalValue: 'Total Value',
    status: 'Status',
    turnover: 'Turnover (Estimated)',
    empty: 'No items found.',
    noCategory: 'No category',
    units: 'units',
    min: 'Min',
    days: 'days',
    noTurnover: 'No history',
  },
  fr: {
    product: 'Produit',
    category: 'Catégorie',
    quantity: 'Quantité',
    unitValue: 'Valeur Unitaire',
    totalValue: 'Valeur Totale',
    status: 'Statut',
    turnover: 'Rotation (Estimée)',
    empty: 'Aucun article trouvé.',
    noCategory: 'Sans catégorie',
    units: 'u.',
    min: 'Min',
    days: 'jours',
    noTurnover: 'Sans historique',
  },
  es: {
    product: 'Producto',
    category: 'Categoría',
    quantity: 'Cantidad',
    unitValue: 'Valor Unitario',
    totalValue: 'Valor Total',
    status: 'Estado',
    turnover: 'Rotación (Estimada)',
    empty: 'No se encontraron ítems.',
    noCategory: 'Sin categoría',
    units: 'un.',
    min: 'Min',
    days: 'días',
    noTurnover: 'Sin historial',
  },
} as const

function toDate(value?: string | { seconds?: number } | null) {
  if (!value) return null

  if (typeof value === 'string') {
    const date = new Date(value)
    return Number.isNaN(date.getTime()) ? null : date
  }

  if (value.seconds) return new Date(value.seconds * 1000)

  return null
}

function getEstimatedTurnoverDays(
  product: Product,
  movements: StockMovement[],
) {
  const now = new Date()

  const last30 = new Date(now)
  last30.setDate(last30.getDate() - 30)

  const last90 = new Date(now)
  last90.setDate(last90.getDate() - 90)

  const recentSales30 = movements.filter((movement) => {
    const date = toDate(movement.createdAt)
    if (!date || date < last30) return false
    if (movement.productId !== product.id) return false
    if (movement.type !== 'exit') return false

    return (
      movement.reason === 'sale' ||
      movement.reason === 'manual' ||
      movement.reason === 'transfer'
    )
  })

  const recentSales90 = movements.filter((movement) => {
    const date = toDate(movement.createdAt)
    if (!date || date < last90) return false
    if (movement.productId !== product.id) return false
    if (movement.type !== 'exit') return false

    return (
      movement.reason === 'sale' ||
      movement.reason === 'manual' ||
      movement.reason === 'transfer'
    )
  })

  const quantity30 = recentSales30.reduce(
    (sum, movement) => sum + Number(movement.quantity || 0),
    0,
  )

  const quantity90 = recentSales90.reduce(
    (sum, movement) => sum + Number(movement.quantity || 0),
    0,
  )

  const avgDailyOutflow =
    quantity30 > 0 ? quantity30 / 30 : quantity90 > 0 ? quantity90 / 90 : 0

  if (avgDailyOutflow <= 0) return null

  return Math.max(Math.round(Number(product.stock || 0) / avgDailyOutflow), 0)
}

export default function StockTable({ products }: { products: Product[] }) {
  const { locale } = useI18n()
  const { user } = useAuthUser()
  const { settings } = useUserSettings(user?.uid)
  const { movements } = useUserMovements(user?.uid)

  const currency = settings.defaultCurrency || 'BRL'
  const copy = copyMap[locale]

  const enrichedProducts = useMemo(() => {
    return products.map((product) => ({
      ...product,
      estimatedTurnoverDays: getEstimatedTurnoverDays(product, movements),
    }))
  }, [products, movements])

  if (enrichedProducts.length === 0) {
    return (
      <div className="rounded-[28px] border border-slate-200 bg-white p-6 text-sm text-slate-500 shadow-sm dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
        {copy.empty}
      </div>
    )
  }

  return (
    <div className="overflow-x-auto">
      <table className="min-w-[1180px] w-full">
        <thead>
          <tr className="border-b border-slate-200 bg-slate-50/90 dark:border-slate-800 dark:bg-slate-950/80">
            <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400">
              {copy.product}
            </th>
            <th className="px-4 py-4 text-left text-xs font-semibold uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400">
              {copy.category}
            </th>
            <th className="px-4 py-4 text-left text-xs font-semibold uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400">
              {copy.quantity}
            </th>
            <th className="px-4 py-4 text-left text-xs font-semibold uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400">
              {copy.unitValue}
            </th>
            <th className="px-4 py-4 text-left text-xs font-semibold uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400">
              {copy.totalValue}
            </th>
            <th className="px-4 py-4 text-left text-xs font-semibold uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400">
              {copy.status}
            </th>
            <th className="px-4 py-4 text-left text-xs font-semibold uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400">
              {copy.turnover}
            </th>
          </tr>
        </thead>

        <tbody>
          {enrichedProducts.map((product) => {
            const totalValue =
              Number(product.stock || 0) * Number(product.salePrice || 0)

            const turnoverDays = product.estimatedTurnoverDays

            const turnoverTone =
              turnoverDays === null
                ? 'neutral'
                : turnoverDays <= 30
                  ? 'positive'
                  : turnoverDays <= 45
                    ? 'neutral'
                    : 'negative'

            return (
              <tr
                key={product.id}
                className="border-b border-slate-200 bg-white transition-colors hover:bg-slate-50/70 dark:border-slate-800 dark:bg-slate-900 dark:hover:bg-slate-800/40"
              >
                <td className="px-6 py-4 align-middle">
                  <p className="text-[1.05rem] font-semibold text-slate-900 dark:text-slate-100">
                    {product.name}
                  </p>
                  <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                    {product.sku}
                  </p>
                </td>

                <td className="px-4 py-4 align-middle text-[15px] font-medium text-slate-700 dark:text-slate-300">
                  {product.category || copy.noCategory}
                </td>

                <td className="px-4 py-4 align-middle">
                  <p className="text-[1.05rem] font-semibold text-slate-900 dark:text-slate-100">
                    {product.stock} {copy.units}
                  </p>
                  <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                    {copy.min}: {product.minStock}
                  </p>
                </td>

                <td className="px-4 py-4 align-middle text-[1.05rem] font-medium text-slate-900 dark:text-slate-100">
                  {formatCurrency(Number(product.salePrice || 0), currency)}
                </td>

                <td className="px-4 py-4 align-middle text-[1.05rem] font-semibold text-slate-900 dark:text-slate-100">
                  {formatCurrency(totalValue, currency)}
                </td>

                <td className="px-4 py-4 align-middle">
                  <ProductStatusBadge status={product.status} />
                </td>

                <td className="px-4 py-4 align-middle">
                  <div
                    className={`inline-flex items-center gap-2 text-[15px] font-medium ${
                      turnoverTone === 'positive'
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : turnoverTone === 'negative'
                          ? 'text-rose-600 dark:text-rose-400'
                          : 'text-amber-600 dark:text-amber-400'
                    }`}
                  >
                    {turnoverTone === 'positive' ? (
                      <TrendingUp size={16} />
                    ) : turnoverTone === 'negative' ? (
                      <TrendingDown size={16} />
                    ) : (
                      <Minus size={16} />
                    )}

                    <span>
                      {turnoverDays === null
                        ? copy.noTurnover
                        : `${turnoverDays} ${copy.days}`}
                    </span>
                  </div>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}