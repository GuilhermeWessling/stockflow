import { useI18n } from '../providers/I18nProvider'
import type { Product } from '../../types/product'
import { useAuthUser } from '../../hooks/useAuthUser'
import { useUserSettings } from '../../hooks/useUserSettings'
import { formatCurrency } from '../../utils/currency'

type EnrichedProduct = Product & {
  potentialRevenue: number
  potentialCost: number
  potentialMargin: number
}

const copyMap = {
  pt: {
    product: 'Produto',
    sku: 'SKU',
    stock: 'Estoque',
    sale: 'Venda',
    cost: 'Custo',
    revenue: 'Receita Potencial',
    margin: 'Margem Potencial',
    empty: 'Nenhum produto encontrado.',
    units: 'un.',
  },
  en: {
    product: 'Product',
    sku: 'SKU',
    stock: 'Stock',
    sale: 'Sale',
    cost: 'Cost',
    revenue: 'Potential Revenue',
    margin: 'Potential Margin',
    empty: 'No products found.',
    units: 'units',
  },
  fr: {
    product: 'Produit',
    sku: 'SKU',
    stock: 'Stock',
    sale: 'Vente',
    cost: 'Coût',
    revenue: 'Revenu Potentiel',
    margin: 'Marge Potentielle',
    empty: 'Aucun produit trouvé.',
    units: 'u.',
  },
  es: {
    product: 'Producto',
    sku: 'SKU',
    stock: 'Stock',
    sale: 'Venta',
    cost: 'Costo',
    revenue: 'Ingreso Potencial',
    margin: 'Margen Potencial',
    empty: 'No se encontraron productos.',
    units: 'un.',
  },
} as const

export default function SalesPotentialTable({
  products,
}: {
  products: EnrichedProduct[]
}) {
  const { locale } = useI18n()
  const { user } = useAuthUser()
  const { settings } = useUserSettings(user?.uid)
  const currency = settings.defaultCurrency || 'BRL'
  const copy = copyMap[locale]

  if (products.length === 0) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-6 text-sm text-slate-500 shadow-sm dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
        {copy.empty}
      </div>
    )
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="overflow-x-auto">
        <table className="min-w-[1180px] w-full">
          <thead>
            <tr className="bg-slate-50 dark:bg-slate-900/70">
              <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-[0.12em] text-slate-500 dark:text-slate-400">
                {copy.product}
              </th>
              <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-[0.12em] text-slate-500 dark:text-slate-400">
                {copy.sku}
              </th>
              <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-[0.12em] text-slate-500 dark:text-slate-400">
                {copy.stock}
              </th>
              <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-[0.12em] text-slate-500 dark:text-slate-400">
                {copy.cost}
              </th>
              <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-[0.12em] text-slate-500 dark:text-slate-400">
                {copy.sale}
              </th>
              <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-[0.12em] text-slate-500 dark:text-slate-400">
                {copy.revenue}
              </th>
              <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-[0.12em] text-slate-500 dark:text-slate-400">
                {copy.margin}
              </th>
            </tr>
          </thead>

          <tbody>
            {products.map((product) => (
              <tr
                key={product.id}
                className="border-t border-slate-200 bg-white transition-colors hover:bg-slate-50/80 dark:border-slate-800 dark:bg-slate-900 dark:hover:bg-slate-800/50"
              >
                <td className="px-6 py-5 align-middle text-[1.05rem] font-semibold text-slate-900 dark:text-slate-100">
                  {product.name}
                </td>
                <td className="px-6 py-5 align-middle text-sm font-medium text-slate-600 dark:text-slate-300">
                  {product.sku}
                </td>
                <td className="px-6 py-5 align-middle text-[1.05rem] font-semibold text-slate-900 dark:text-slate-100">
                  {product.stock} {copy.units}
                </td>
                <td className="px-6 py-5 align-middle text-[1.05rem] font-medium text-slate-900 dark:text-slate-100">
                  {formatCurrency(Number(product.costPrice || 0), currency)}
                </td>
                <td className="px-6 py-5 align-middle text-[1.05rem] font-medium text-slate-900 dark:text-slate-100">
                  {formatCurrency(Number(product.salePrice || 0), currency)}
                </td>
                <td className="px-6 py-5 align-middle text-[1.05rem] font-semibold text-slate-900 dark:text-slate-100">
                  {formatCurrency(product.potentialRevenue, currency)}
                </td>
                <td className="px-6 py-5 align-middle">
                  <span
                    className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
                      product.potentialMargin >= 0
                        ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300'
                        : 'bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300'
                    }`}
                  >
                    {formatCurrency(product.potentialMargin, currency)}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}