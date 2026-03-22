import { useMemo, useState } from 'react'
import { FolderOpen, Pencil, Plus, Search, Trash2 } from 'lucide-react'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { Input } from '../components/ui/Field'
import { EmptyState, LoadingState } from '../components/ui/States'
import { useConfirm } from '../components/providers/ConfirmProvider'
import { useToast } from '../components/providers/ToastProvider'
import { useAuthUser } from '../hooks/useAuthUser'
import { useUserCategories } from '../hooks/useUserCategories'
import { useUserProducts } from '../hooks/useUserProducts'
import {
  createCategory,
  deleteCategory,
  updateCategory,
} from '../services/categories'
import type { ReferenceItem } from '../types/reference'
import { validateRequiredName } from '../utils/validation'
import { useI18n } from '../components/providers/I18nProvider'

type CategoryFormState = {
  name: string
  description: string
}

type CategoryWithStats = ReferenceItem & {
  productCount: number
  percentage: number
}

const EMPTY_FORM: CategoryFormState = {
  name: '',
  description: '',
}

const copyMap = {
  pt: {
    title: 'Categorias',
    description: 'Organize seus produtos em categorias',
    newCategory: 'Nova Categoria',
    editCategory: 'Editar categoria',
    createCategory: 'Nova categoria',
    firebaseInfo: 'Os dados serão salvos no Firebase da conta autenticada.',
    categoryName: 'Nome da categoria',
    categoryDescription: 'Descrição da categoria',
    saveChanges: 'Salvar alterações',
    saveCategory: 'Salvar categoria',
    cancel: 'Cancelar',
    searchTop: 'Buscar produtos, SKU, categorias...',
    searchCategory: 'Buscar categoria...',
    totalCategories: 'Total de Categorias',
    registeredProducts: 'Produtos Cadastrados',
    averagePerCategory: 'Média por Categoria',
    noResults: 'Nenhuma categoria encontrada',
    noResultsDescription: 'Cadastre categorias ou ajuste a busca para localizar registros.',
    distribution: 'Distribuição de Produtos',
    emptyDistribution: 'Sem distribuição para exibir',
    emptyDistributionDescription: 'Cadastre categorias e associe produtos para visualizar a distribuição.',
    noDescription: 'Sem descrição',
    products: 'Produtos',
    percentage: 'Percentual',
    actions: 'Ações',
    createdSuccess: 'Categoria criada com sucesso.',
    updatedSuccess: 'Categoria atualizada com sucesso.',
    deletedSuccess: 'Categoria excluída com sucesso.',
    createError: 'Erro ao criar categoria.',
    updateError: 'Erro ao atualizar categoria.',
    deleteError: 'Erro ao excluir categoria.',
    linkedProductsError: 'Existem produtos vinculados a essa categoria.',
    deleteTitle: 'Excluir categoria',
    deleteDescription: 'Deseja realmente excluir a categoria',
    requiredName: 'Informe o nome da categoria.',
    delete: 'Excluir',
  },
  en: {
    title: 'Categories',
    description: 'Organize your products into categories',
    newCategory: 'New Category',
    editCategory: 'Edit category',
    createCategory: 'New category',
    firebaseInfo: 'Data will be saved to the authenticated account Firebase.',
    categoryName: 'Category name',
    categoryDescription: 'Category description',
    saveChanges: 'Save changes',
    saveCategory: 'Save category',
    cancel: 'Cancel',
    searchTop: 'Search products, SKU, categories...',
    searchCategory: 'Search category...',
    totalCategories: 'Total Categories',
    registeredProducts: 'Registered Products',
    averagePerCategory: 'Average per Category',
    noResults: 'No categories found',
    noResultsDescription: 'Register categories or adjust the search to find records.',
    distribution: 'Product Distribution',
    emptyDistribution: 'No distribution to display',
    emptyDistributionDescription: 'Create categories and link products to view the distribution.',
    noDescription: 'No description',
    products: 'Products',
    percentage: 'Percentage',
    actions: 'Actions',
    createdSuccess: 'Category created successfully.',
    updatedSuccess: 'Category updated successfully.',
    deletedSuccess: 'Category deleted successfully.',
    createError: 'Error creating category.',
    updateError: 'Error updating category.',
    deleteError: 'Error deleting category.',
    linkedProductsError: 'There are products linked to this category.',
    deleteTitle: 'Delete category',
    deleteDescription: 'Do you really want to delete the category',
    requiredName: 'Enter the category name.',
    delete: 'Delete',
  },
  fr: {
    title: 'Catégories',
    description: 'Organisez vos produits en catégories',
    newCategory: 'Nouvelle Catégorie',
    editCategory: 'Modifier la catégorie',
    createCategory: 'Nouvelle catégorie',
    firebaseInfo: 'Les données seront enregistrées dans Firebase du compte authentifié.',
    categoryName: 'Nom de la catégorie',
    categoryDescription: 'Description de la catégorie',
    saveChanges: 'Enregistrer les modifications',
    saveCategory: 'Enregistrer la catégorie',
    cancel: 'Annuler',
    searchTop: 'Rechercher produits, SKU, catégories...',
    searchCategory: 'Rechercher catégorie...',
    totalCategories: 'Total Catégories',
    registeredProducts: 'Produits Enregistrés',
    averagePerCategory: 'Moyenne par Catégorie',
    noResults: 'Aucune catégorie trouvée',
    noResultsDescription: 'Enregistrez des catégories ou ajustez la recherche.',
    distribution: 'Répartition des Produits',
    emptyDistribution: 'Aucune répartition à afficher',
    emptyDistributionDescription: 'Créez des catégories et associez des produits.',
    noDescription: 'Sans description',
    products: 'Produits',
    percentage: 'Pourcentage',
    actions: 'Actions',
    createdSuccess: 'Catégorie créée avec succès.',
    updatedSuccess: 'Catégorie mise à jour avec succès.',
    deletedSuccess: 'Catégorie supprimée avec succès.',
    createError: 'Erreur lors de la création de la catégorie.',
    updateError: 'Erreur lors de la mise à jour de la catégorie.',
    deleteError: 'Erreur lors de la suppression de la catégorie.',
    linkedProductsError: 'Des produits sont liés à cette catégorie.',
    deleteTitle: 'Supprimer la catégorie',
    deleteDescription: 'Voulez-vous vraiment supprimer la catégorie',
    requiredName: 'Renseignez le nom de la catégorie.',
    delete: 'Supprimer',
  },
  es: {
    title: 'Categorías',
    description: 'Organiza tus productos en categorías',
    newCategory: 'Nueva Categoría',
    editCategory: 'Editar categoría',
    createCategory: 'Nueva categoría',
    firebaseInfo: 'Los datos se guardarán en Firebase de la cuenta autenticada.',
    categoryName: 'Nombre de la categoría',
    categoryDescription: 'Descripción de la categoría',
    saveChanges: 'Guardar cambios',
    saveCategory: 'Guardar categoría',
    cancel: 'Cancelar',
    searchTop: 'Buscar productos, SKU, categorías...',
    searchCategory: 'Buscar categoría...',
    totalCategories: 'Total de Categorías',
    registeredProducts: 'Productos Registrados',
    averagePerCategory: 'Promedio por Categoría',
    noResults: 'No se encontraron categorías',
    noResultsDescription: 'Registra categorías o ajusta la búsqueda.',
    distribution: 'Distribución de Productos',
    emptyDistribution: 'No hay distribución para mostrar',
    emptyDistributionDescription: 'Crea categorías y vincula productos para verla.',
    noDescription: 'Sin descripción',
    products: 'Productos',
    percentage: 'Porcentaje',
    actions: 'Acciones',
    createdSuccess: 'Categoría creada con éxito.',
    updatedSuccess: 'Categoría actualizada con éxito.',
    deletedSuccess: 'Categoría eliminada con éxito.',
    createError: 'Error al crear categoría.',
    updateError: 'Error al actualizar categoría.',
    deleteError: 'Error al eliminar categoría.',
    linkedProductsError: 'Hay productos vinculados a esta categoría.',
    deleteTitle: 'Eliminar categoría',
    deleteDescription: '¿Realmente deseas eliminar la categoría',
    requiredName: 'Ingresa el nombre de la categoría.',
    delete: 'Eliminar',
  },
} as const

function normalizeText(value: string) {
  return value.trim().toLowerCase()
}

export default function Categories() {
  const { locale } = useI18n()
  const copy = copyMap[locale]
  const { user } = useAuthUser()
  const { categories, loading } = useUserCategories(user?.uid)
  const { products } = useUserProducts(user?.uid)
  const { confirm } = useConfirm()
  const { showToast } = useToast()

  const [search, setSearch] = useState('')
  const [isCreating, setIsCreating] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [form, setForm] = useState<CategoryFormState>(EMPTY_FORM)

  const categoriesWithStats = useMemo<CategoryWithStats[]>(() => {
    const totalProducts = products.length

    return categories.map((category) => {
      const productCount = products.filter(
        (product) =>
          normalizeText(product.category || '') === normalizeText(category.name),
      ).length

      const percentage =
        totalProducts > 0 ? (productCount / totalProducts) * 100 : 0

      return {
        ...category,
        productCount,
        percentage,
      }
    })
  }, [categories, products])

  const filteredCategories = useMemo(() => {
    const term = normalizeText(search)

    if (!term) {
      return categoriesWithStats
    }

    return categoriesWithStats.filter((category) =>
      [category.name, category.description || '']
        .join(' ')
        .toLowerCase()
        .includes(term),
    )
  }, [search, categoriesWithStats])

  const totalCategories = categoriesWithStats.length
  const registeredProducts = products.length
  const averageProducts =
    totalCategories > 0 ? registeredProducts / totalCategories : 0

  function fillForm(category?: ReferenceItem) {
    if (!category) {
      setForm(EMPTY_FORM)
      return
    }

    setForm({
      name: category.name || '',
      description: category.description || '',
    })
  }

  function resetForm() {
    setIsCreating(false)
    setEditingId(null)
    setForm(EMPTY_FORM)
  }

  function startCreate() {
    setEditingId(null)
    setIsCreating(true)
    fillForm()
  }

  function startEdit(category: ReferenceItem) {
    setIsCreating(false)
    setEditingId(category.id)
    fillForm(category)
  }

  function updateFormField<K extends keyof CategoryFormState>(
    field: K,
    value: CategoryFormState[K],
  ) {
    setForm((current) => ({
      ...current,
      [field]: value,
    }))
  }

  async function handleCreateCategory() {
    if (!user) return

    const nameError = validateRequiredName(form.name, copy.requiredName)
    if (nameError) {
      showToast({ kind: 'error', title: copy.requiredName })
      return
    }

    try {
      await createCategory({
        userId: user.uid,
        name: form.name,
        description: form.description,
      })

      showToast({
        kind: 'success',
        title: copy.createdSuccess,
      })

      resetForm()
    } catch (error) {
      showToast({
        kind: 'error',
        title:
          error instanceof Error
            ? error.message
            : copy.createError,
      })
    }
  }

  async function handleUpdateCategory() {
    if (!user || !editingId) return

    const nameError = validateRequiredName(form.name, copy.requiredName)
    if (nameError) {
      showToast({ kind: 'error', title: copy.requiredName })
      return
    }

    try {
      await updateCategory({
        userId: user.uid,
        categoryId: editingId,
        name: form.name,
        description: form.description,
      })

      showToast({
        kind: 'success',
        title: copy.updatedSuccess,
      })

      resetForm()
    } catch (error) {
      showToast({
        kind: 'error',
        title:
          error instanceof Error
            ? error.message
            : copy.updateError,
      })
    }
  }

  async function handleDeleteCategory(category: CategoryWithStats) {
    if (!user) return

    const hasLinkedProducts = products.some(
      (product) =>
        normalizeText(product.category || '') === normalizeText(category.name),
    )

    if (hasLinkedProducts) {
      showToast({
        kind: 'error',
        title: copy.linkedProductsError,
      })
      return
    }

    const confirmed = await confirm({
      title: copy.deleteTitle,
      description: `${copy.deleteDescription} "${category.name}"?`,
      confirmLabel: copy.delete,
      tone: 'danger',
    })

    if (!confirmed) return

    try {
      await deleteCategory(user.uid, category.id)

      showToast({
        kind: 'success',
        title: copy.deletedSuccess,
      })

      if (editingId === category.id) {
        resetForm()
      }
    } catch (error) {
      showToast({
        kind: 'error',
        title:
          error instanceof Error
            ? error.message
            : copy.deleteError,
      })
    }
  }

  if (loading) {
    return <LoadingState message={`${copy.title}...`} />
  }

  return (
    <div className="min-h-full space-y-6 bg-slate-50 p-6 dark:bg-slate-950">
      <div className="flex flex-col gap-4">
        <div className="relative max-w-xl">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400 dark:text-slate-500" />
          <Input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder={copy.searchTop}
            className="h-12 rounded-xl border-slate-200 bg-white pl-11 text-sm shadow-sm dark:border-slate-800 dark:bg-slate-900"
          />
        </div>

        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <h1 className="text-4xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
              {copy.title}
            </h1>
            <p className="mt-2 text-base text-slate-500 dark:text-slate-400">
              {copy.description}
            </p>
          </div>

          <Button
            className="h-12 rounded-xl px-5"
            leftIcon={<Plus size={16} />}
            onClick={startCreate}
          >
            {copy.newCategory}
          </Button>
        </div>
      </div>

      {(isCreating || editingId) && (
        <Card className="space-y-5">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
              {editingId ? copy.editCategory : copy.createCategory}
            </h2>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              {copy.firebaseInfo}
            </p>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <Input
              value={form.name}
              onChange={(event) => updateFormField('name', event.target.value)}
              placeholder={copy.categoryName}
              className="h-12 rounded-xl"
            />

            <Input
              value={form.description}
              onChange={(event) =>
                updateFormField('description', event.target.value)
              }
              placeholder={copy.categoryDescription}
              className="h-12 rounded-xl"
            />
          </div>

          <div className="flex flex-wrap gap-3">
            {editingId ? (
              <Button onClick={() => void handleUpdateCategory()}>
                {copy.saveChanges}
              </Button>
            ) : (
              <Button onClick={() => void handleCreateCategory()}>
                {copy.saveCategory}
              </Button>
            )}

            <Button variant="secondary" onClick={resetForm}>
              {copy.cancel}
            </Button>
          </div>
        </Card>
      )}

      <Card className="p-4 md:p-6">
        <div className="relative">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400 dark:text-slate-500" />
          <Input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder={copy.searchCategory}
            className="h-12 rounded-xl border-slate-200 bg-slate-50 pl-11 text-sm dark:border-slate-700 dark:bg-slate-800"
          />
        </div>
      </Card>

      <div className="grid gap-4 md:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm shadow-slate-200/50 dark:border-slate-800 dark:bg-slate-900 dark:shadow-none">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600 dark:bg-blue-950/30 dark:text-blue-300">
              <FolderOpen className="h-5 w-5" />
            </div>

            <div>
              <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
                {copy.totalCategories}
              </p>
              <p className="mt-1 text-4xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
                {totalCategories}
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm shadow-slate-200/50 dark:border-slate-800 dark:bg-slate-900 dark:shadow-none">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-green-50 text-green-600 dark:bg-green-950/30 dark:text-green-300">
              <FolderOpen className="h-5 w-5" />
            </div>

            <div>
              <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
                {copy.registeredProducts}
              </p>
              <p className="mt-1 text-4xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
                {registeredProducts}
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm shadow-slate-200/50 dark:border-slate-800 dark:bg-slate-900 dark:shadow-none">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-violet-50 text-violet-600 dark:bg-violet-950/30 dark:text-violet-300">
              <FolderOpen className="h-5 w-5" />
            </div>

            <div>
              <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
                {copy.averagePerCategory}
              </p>
              <p className="mt-1 text-4xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
                {averageProducts.toFixed(1)}
              </p>
            </div>
          </div>
        </div>
      </div>

      <Card className="overflow-hidden p-0">
        {filteredCategories.length === 0 ? (
          <div className="p-6">
            <EmptyState
              title={copy.noResults}
              description={copy.noResultsDescription}
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-[1180px] w-full">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-900/70">
                  <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-[0.12em] text-slate-500 dark:text-slate-400">
                    {copy.title}
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-[0.12em] text-slate-500 dark:text-slate-400">
                    {copy.categoryDescription}
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-[0.12em] text-slate-500 dark:text-slate-400">
                    {copy.products}
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-[0.12em] text-slate-500 dark:text-slate-400">
                    {copy.percentage}
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-[0.12em] text-slate-500 dark:text-slate-400">
                    {copy.actions}
                  </th>
                </tr>
              </thead>

              <tbody>
                {filteredCategories.map((category) => (
                  <tr
                    key={category.id}
                    className="border-t border-slate-200 bg-white transition-colors hover:bg-slate-50/80 dark:border-slate-800 dark:bg-slate-900 dark:hover:bg-slate-800/50"
                  >
                    <td className="px-6 py-5 align-middle">
                      <div className="flex items-center gap-4">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600 dark:bg-blue-950/30 dark:text-blue-300">
                          <FolderOpen className="h-5 w-5" />
                        </div>

                        <p className="text-[1.05rem] font-semibold text-slate-900 dark:text-slate-100">
                          {category.name}
                        </p>
                      </div>
                    </td>

                    <td className="px-6 py-5 align-middle">
                      <p className="text-sm font-medium text-slate-600 dark:text-slate-300">
                        {category.description || copy.noDescription}
                      </p>
                    </td>

                    <td className="px-6 py-5 align-middle">
                      <p className="text-[1.05rem] font-semibold text-slate-900 dark:text-slate-100">
                        {category.productCount}
                      </p>
                    </td>

                    <td className="px-6 py-5 align-middle">
                      <div className="flex items-center gap-3">
                        <div className="h-2 w-24 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                          <div
                            className="h-full rounded-full bg-blue-600"
                            style={{ width: `${Math.min(category.percentage, 100)}%` }}
                          />
                        </div>
                        <span className="text-sm font-medium text-slate-600 dark:text-slate-300">
                          {category.percentage.toFixed(1)}%
                        </span>
                      </div>
                    </td>

                    <td className="px-6 py-5 align-middle">
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          className="rounded-lg p-2 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-300"
                          onClick={() => startEdit(category)}
                        >
                          <Pencil className="h-4 w-4" />
                        </button>

                        <button
                          type="button"
                          className="rounded-lg p-2 text-slate-500 transition-colors hover:bg-rose-50 hover:text-rose-700 dark:hover:bg-rose-950/20 dark:hover:text-rose-300"
                          onClick={() => void handleDeleteCategory(category)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <Card>
        <div>
          <h2 className="text-3xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
            {copy.distribution}
          </h2>
        </div>

        {filteredCategories.length === 0 ? (
          <div className="mt-6">
            <EmptyState
              title={copy.emptyDistribution}
              description={copy.emptyDistributionDescription}
            />
          </div>
        ) : (
          <div className="mt-8 space-y-5">
            {filteredCategories
              .slice()
              .sort((a, b) => b.productCount - a.productCount)
              .map((category) => (
                <div key={category.id} className="grid grid-cols-[120px_1fr_48px] items-center gap-4">
                  <p className="truncate text-base font-medium text-slate-700 dark:text-slate-300">
                    {category.name}
                  </p>

                  <div className="relative h-7 overflow-hidden rounded-xl bg-slate-200 dark:bg-slate-800">
                    <div
                      className="flex h-full items-center justify-end rounded-xl bg-blue-600 pr-3 text-sm font-semibold text-white"
                      style={{ width: `${Math.max(category.percentage, 8)}%` }}
                    >
                      {category.percentage > 0 ? `${category.percentage.toFixed(1)}%` : ''}
                    </div>
                  </div>

                  <p className="text-right text-base font-semibold text-slate-700 dark:text-slate-300">
                    {category.productCount}
                  </p>
                </div>
              ))}
          </div>
        )}
      </Card>
    </div>
  )
}