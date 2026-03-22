import { useI18n } from '../providers/I18nProvider'

type ProductStatus = 'in_stock' | 'low_stock' | 'out_of_stock'

export default function ProductStatusBadge({
  status,
}: {
  status: ProductStatus
}) {
  const { locale } = useI18n()

  const labels = {
    pt: {
      in_stock: 'Em estoque',
      low_stock: 'Estoque baixo',
      out_of_stock: 'Sem estoque',
    },
    en: {
      in_stock: 'In stock',
      low_stock: 'Low stock',
      out_of_stock: 'Out of stock',
    },
    fr: {
      in_stock: 'En stock',
      low_stock: 'Stock faible',
      out_of_stock: 'Rupture',
    },
    es: {
      in_stock: 'En stock',
      low_stock: 'Stock bajo',
      out_of_stock: 'Sin stock',
    },
  } as const

  const styles = {
    in_stock:
      'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300',
    low_stock:
      'bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300',
    out_of_stock:
      'bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300',
  } as const

  return (
    <span
      className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${styles[status]}`}
    >
      {labels[locale][status]}
    </span>
  )
}