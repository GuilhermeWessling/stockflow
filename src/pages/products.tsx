import { Layers, Plus, Search } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import ProductTable from '../components/products/ProductTable'
import { useI18n } from '../components/providers/I18nProvider'
import { Button } from '../components/ui/Button'
import { useAuthUser } from '../hooks/useAuthUser'
import { useUserProducts } from '../hooks/useUserProducts'

const pageCopy = {
  pt: {
    title: 'Produtos',
    description: 'Gerencie seu catálogo de produtos e estoque',
    addProduct: 'Adicionar Produto',
    searchPlaceholder: 'Buscar por nome ou SKU...',
    allCategories: 'Todas as categorias',
    allStatuses: 'Todos os status',
    inStock: 'Em estoque',
    lowStock: 'Estoque baixo',
    outOfStock: 'Sem estoque',
    loading: 'Carregando produtos...',
    totalResults: 'resultado(s)',
  },
  en: {
    title: 'Products',
    description: 'Manage your product catalog and inventory',
    addProduct: 'Add Product',
    searchPlaceholder: 'Search by name or SKU...',
    allCategories: 'All categories',
    allStatuses: 'All statuses',
    inStock: 'In stock',
    lowStock: 'Low stock',
    outOfStock: 'Out of stock',
    loading: 'Loading products...',
    totalResults: 'result(s)',
  },
  fr: {
    title: 'Produits',
    description: 'Gérez votre catalogue de produits et votre stock',
    addProduct: 'Ajouter un produit',
    searchPlaceholder: 'Rechercher par nom ou SKU...',
    allCategories: 'Toutes les catégories',
    allStatuses: 'Tous les statuts',
    inStock: 'En stock',
    lowStock: 'Stock faible',
    outOfStock: 'Rupture de stock',
    loading: 'Chargement des produits...',
    totalResults: 'résultat(s)',
  },
  es: {
    title: 'Productos',
    description: 'Gestiona tu catálogo de productos e inventario',
    addProduct: 'Agregar producto',
    searchPlaceholder: 'Buscar por nombre o SKU...',
    allCategories: 'Todas las categorías',
    allStatuses: 'Todos los estados',
    inStock: 'En stock',
    lowStock: 'Stock bajo',
    outOfStock: 'Sin stock',
    loading: 'Cargando productos...',
    totalResults: 'resultado(s)',
  },
} as const

export default function Products() {
  const navigate = useNavigate()
  const { locale } = useI18n()
  const { user } = useAuthUser()
  const { products, loading } = useUserProducts(user?.uid)
  const copy = pageCopy[locale]

  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('')
  const [status, setStatus] = useState('')

  const categories = useMemo(() => {
    return [...new Set(products.map((product) => product.category).filter(Boolean))].sort((a, b) =>
      a.localeCompare(b, 'pt-BR'),
    )
  }, [products])

  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const haystack = [product.name, product.sku, product.category, product.supplier]
        .join(' ')
        .toLowerCase()

      const matchesSearch =
        !search.trim() || haystack.includes(search.trim().toLowerCase())

      const matchesCategory = !category || product.category === category
      const matchesStatus = !status || product.status === status

      return matchesSearch && matchesCategory && matchesStatus
    })
  }, [products, search, category, status])

  if (loading) {
    return (
      <div className="rounded-3xl border border-slate-200 bg-white p-6 text-sm text-slate-500 shadow-sm dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
        {copy.loading}
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <section className="rounded-[28px] border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col gap-4 border-b border-slate-200 px-6 py-6 dark:border-slate-800 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
              {copy.title}
            </h1>
            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
              {copy.description}
            </p>
          </div>

          <Button
            onClick={() => navigate('/products/new')}
            leftIcon={<Plus size={18} />}
            className="h-12 rounded-2xl px-5 text-sm font-semibold shadow-sm"
          >
            {copy.addProduct}
          </Button>
        </div>

        <div className="space-y-4 px-6 py-5">
          <div className="grid gap-3 xl:grid-cols-[1.3fr_0.65fr_0.65fr]">
            <div className="relative">
              <Search
                size={18}
                className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={copy.searchPlaceholder}
                className="h-12 w-full rounded-2xl border border-slate-200 bg-white py-3 pl-11 pr-4 text-sm text-slate-700 outline-none transition focus:border-blue-400 focus:ring-4 focus:ring-blue-100 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200 dark:focus:border-blue-600 dark:focus:ring-blue-950/50"
              />
            </div>

            <div className="relative">
              <Layers
                size={18}
                className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="h-12 w-full rounded-2xl border border-slate-200 bg-white py-3 pl-11 pr-4 text-sm text-slate-700 outline-none transition focus:border-blue-400 focus:ring-4 focus:ring-blue-100 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200 dark:focus:border-blue-600 dark:focus:ring-blue-950/50"
              >
                <option value="">{copy.allCategories}</option>
                {categories.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>

            <div className="relative">
              <Layers
                size={18}
                className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="h-12 w-full rounded-2xl border border-slate-200 bg-white py-3 pl-11 pr-4 text-sm text-slate-700 outline-none transition focus:border-blue-400 focus:ring-4 focus:ring-blue-100 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200 dark:focus:border-blue-600 dark:focus:ring-blue-950/50"
              >
                <option value="">{copy.allStatuses}</option>
                <option value="in_stock">{copy.inStock}</option>
                <option value="low_stock">{copy.lowStock}</option>
                <option value="out_of_stock">{copy.outOfStock}</option>
              </select>
            </div>
          </div>

          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-500 dark:text-slate-400">
              {filteredProducts.length} {copy.totalResults}
            </p>
          </div>
        </div>
      </section>

      <ProductTable products={filteredProducts} />
    </div>
  )
}