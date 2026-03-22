import { useI18n } from '../providers/I18nProvider'
import ProductStatusBadge from '../products/ProductStatusBadge'
import type { Product } from '../../types/product'

const copyMap = {
  pt: {
    product: 'Produto',
    sku: 'SKU',
    category: 'Categoria',
    stock: 'Estoque',
    minimum: 'Mínimo',
    priority: 'Prioridade',
    status: 'Status',
    empty: 'Nenhum alerta encontrado.',
    noCategory: 'Sem categoria',
    critical: 'Crítica',
    high: 'Alta',
    moderate: 'Moderada',
  },
  en: {
    product: 'Product',
    sku: 'SKU',
    category: 'Category',
    stock: 'Stock',
    minimum: 'Minimum',
    priority: 'Priority',
    status: 'Status',
    empty: 'No alerts found.',
    noCategory: 'No category',
    critical: 'Critical',
    high: 'High',
    moderate: 'Moderate',
  },
  fr: {
    product: 'Produit',
    sku: 'SKU',
    category: 'Catégorie',
    stock: 'Stock',
    minimum: 'Minimum',
    priority: 'Priorité',
    status: 'Statut',
    empty: 'Aucune alerte trouvée.',
    noCategory: 'Sans catégorie',
    critical: 'Critique',
    high: 'Haute',
    moderate: 'Modérée',
  },
  es: {
    product: 'Producto',
    sku: 'SKU',
    category: 'Categoría',
    stock: 'Stock',
    minimum: 'Mínimo',
    priority: 'Prioridad',
    status: 'Estado',
    empty: 'No se encontraron alertas.',
    noCategory: 'Sin categoría',
    critical: 'Crítica',
    high: 'Alta',
    moderate: 'Moderada',
  },
} as const

export default function AlertsTable({ products }: { products: Product[] }) {
  const { locale } = useI18n()
  const copy = copyMap[locale]

  function getPriority(product: Product) {
    if (product.status === 'out_of_stock') return copy.critical
    if (
      product.status === 'low_stock' &&
      Number(product.stock || 0) <= Math.max(1, Math.floor(Number(product.minStock || 0) / 2))
    ) {
      return copy.high
    }
    return copy.moderate
  }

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
        <table className="min-w-[1080px] w-full">
          <thead>
            <tr className="bg-slate-50 dark:bg-slate-900/70">
              <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-[0.12em] text-slate-500 dark:text-slate-400">
                {copy.product}
              </th>
              <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-[0.12em] text-slate-500 dark:text-slate-400">
                {copy.sku}
              </th>
              <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-[0.12em] text-slate-500 dark:text-slate-400">
                {copy.category}
              </th>
              <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-[0.12em] text-slate-500 dark:text-slate-400">
                {copy.stock}
              </th>
              <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-[0.12em] text-slate-500 dark:text-slate-400">
                {copy.minimum}
              </th>
              <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-[0.12em] text-slate-500 dark:text-slate-400">
                {copy.priority}
              </th>
              <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-[0.12em] text-slate-500 dark:text-slate-400">
                {copy.status}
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
                <td className="px-6 py-5 align-middle text-sm font-medium text-slate-600 dark:text-slate-300">
                  {product.category || copy.noCategory}
                </td>
                <td className="px-6 py-5 align-middle text-[1.05rem] font-semibold text-slate-900 dark:text-slate-100">
                  {product.stock}
                </td>
                <td className="px-6 py-5 align-middle text-[1.05rem] font-medium text-slate-900 dark:text-slate-100">
                  {product.minStock}
                </td>
                <td className="px-6 py-5 align-middle">
                  <span className="inline-flex rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700 dark:bg-blue-950/40 dark:text-blue-300">
                    {getPriority(product)}
                  </span>
                </td>
                <td className="px-6 py-5 align-middle">
                  <ProductStatusBadge status={product.status} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}