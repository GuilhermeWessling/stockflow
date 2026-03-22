import {
  Package2,
  Pencil,
  Save,
  Trash2,
  X,
} from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { useConfirm } from '../providers/ConfirmProvider'
import { useI18n } from '../providers/I18nProvider'
import { useToast } from '../providers/ToastProvider'
import { Button } from '../ui/Button'
import { Field, Input, Select, TextArea } from '../ui/Field'
import { useAuthUser } from '../../hooks/useAuthUser'
import { useUserCategories } from '../../hooks/useUserCategories'
import { useUserSettings } from '../../hooks/useUserSettings'
import { useUserSuppliers } from '../../hooks/useUserSuppliers'
import { createCategory } from '../../services/categories'
import { deleteProduct, updateProduct } from '../../services/products'
import { createSupplier } from '../../services/suppliers'
import type { Product, ProductFormValues } from '../../types/product'
import { formatCurrency } from '../../utils/currency'
import { getProductStatus } from '../../utils/inventory'
import { log } from '../../utils/logger'
import { validateProduct } from '../../utils/validation'
import ProductStatusBadge from './ProductStatusBadge'

const copyMap = {
  pt: {
    product: 'Produto',
    sku: 'SKU',
    category: 'Categoria',
    quantity: 'Quantidade',
    cost: 'Preço de custo',
    sale: 'Preço de venda',
    margin: 'Margem',
    status: 'Status',
    actions: 'Ações',
    empty: 'Nenhum produto encontrado.',
    noCategory: 'Sem categoria',
    noSupplier: 'Sem fornecedor',
    units: 'un.',
    min: 'Min',
    edit: 'Editar produto',
    delete: 'Excluir produto',
    modalTitle: 'Editar Produto',
    modalDescription: 'Atualize as informações operacionais e comerciais do produto',
    productPreview: 'Identificação do produto',
    productPreviewHint: 'Prévia visual baseada no nome e SKU do item',
    fieldName: 'Nome do Produto *',
    fieldSku: 'SKU *',
    fieldCategory: 'Categoria *',
    fieldSupplier: 'Fornecedor *',
    fieldStock: 'Quantidade em Estoque *',
    fieldMinStock: 'Estoque Mínimo *',
    fieldCostPrice: 'Preço de Custo *',
    fieldSalePrice: 'Preço de Venda *',
    fieldReorderSuggestion: 'Sugestão de Reposição',
    fieldStorageLocation: 'Localização no Estoque',
    fieldNotes: 'Observações',
    marginUnit: 'Margem unitária',
    statusCalculated: 'Status calculado',
    createCategory: 'Nova categoria',
    createSupplier: 'Novo fornecedor',
    cancel: 'Cancelar',
    save: 'Salvar Alterações',
    saving: 'Salvando...',
    close: 'Fechar',
    deleteConfirmTitle: 'Excluir produto',
    deleteConfirmDescription:
      'Essa ação remove o produto da conta autenticada e não poderá ser desfeita.',
    deleteConfirmLabel: 'Excluir',
    deletedSuccess: 'Produto excluído com sucesso.',
    updatedSuccess: 'Produto atualizado com sucesso.',
    updateError: 'Erro ao atualizar produto.',
    deleteError: 'Erro ao excluir produto.',
    reviewFields: 'Revise os campos obrigatórios.',
    createdCategory: 'Categoria criada com sucesso.',
    createdSupplier: 'Fornecedor criado com sucesso.',
    createCategoryPrompt: 'Digite o nome da nova categoria',
    createSupplierPrompt: 'Digite o nome do novo fornecedor',
  },
  en: {
    product: 'Product',
    sku: 'SKU',
    category: 'Category',
    quantity: 'Quantity',
    cost: 'Cost price',
    sale: 'Sale price',
    margin: 'Margin',
    status: 'Status',
    actions: 'Actions',
    empty: 'No products found.',
    noCategory: 'No category',
    noSupplier: 'No supplier',
    units: 'units',
    min: 'Min',
    edit: 'Edit product',
    delete: 'Delete product',
    modalTitle: 'Edit Product',
    modalDescription: 'Update the operational and commercial information of the product',
    productPreview: 'Product identification',
    productPreviewHint: 'Visual preview based on the item name and SKU',
    fieldName: 'Product Name *',
    fieldSku: 'SKU *',
    fieldCategory: 'Category *',
    fieldSupplier: 'Supplier *',
    fieldStock: 'Stock Quantity *',
    fieldMinStock: 'Minimum Stock *',
    fieldCostPrice: 'Cost Price *',
    fieldSalePrice: 'Sale Price *',
    fieldReorderSuggestion: 'Reorder Suggestion',
    fieldStorageLocation: 'Storage Location',
    fieldNotes: 'Notes',
    marginUnit: 'Unit margin',
    statusCalculated: 'Calculated status',
    createCategory: 'New category',
    createSupplier: 'New supplier',
    cancel: 'Cancel',
    save: 'Save Changes',
    saving: 'Saving...',
    close: 'Close',
    deleteConfirmTitle: 'Delete product',
    deleteConfirmDescription:
      'This action removes the product from the authenticated account and cannot be undone.',
    deleteConfirmLabel: 'Delete',
    deletedSuccess: 'Product deleted successfully.',
    updatedSuccess: 'Product updated successfully.',
    updateError: 'Error updating product.',
    deleteError: 'Error deleting product.',
    reviewFields: 'Review the required fields.',
    createdCategory: 'Category created successfully.',
    createdSupplier: 'Supplier created successfully.',
    createCategoryPrompt: 'Enter the new category name',
    createSupplierPrompt: 'Enter the new supplier name',
  },
  fr: {
    product: 'Produit',
    sku: 'SKU',
    category: 'Catégorie',
    quantity: 'Quantité',
    cost: 'Prix de revient',
    sale: 'Prix de vente',
    margin: 'Marge',
    status: 'Statut',
    actions: 'Actions',
    empty: 'Aucun produit trouvé.',
    noCategory: 'Sans catégorie',
    noSupplier: 'Sans fournisseur',
    units: 'u.',
    min: 'Min',
    edit: 'Modifier le produit',
    delete: 'Supprimer le produit',
    modalTitle: 'Modifier le Produit',
    modalDescription: 'Mettez à jour les informations opérationnelles et commerciales du produit',
    productPreview: 'Identification du produit',
    productPreviewHint: 'Aperçu visuel basé sur le nom et le SKU',
    fieldName: 'Nom du Produit *',
    fieldSku: 'SKU *',
    fieldCategory: 'Catégorie *',
    fieldSupplier: 'Fournisseur *',
    fieldStock: 'Quantité en Stock *',
    fieldMinStock: 'Stock Minimum *',
    fieldCostPrice: 'Prix de Revient *',
    fieldSalePrice: 'Prix de Vente *',
    fieldReorderSuggestion: 'Suggestion de Réapprovisionnement',
    fieldStorageLocation: 'Emplacement de Stockage',
    fieldNotes: 'Observations',
    marginUnit: 'Marge unitaire',
    statusCalculated: 'Statut calculé',
    createCategory: 'Nouvelle catégorie',
    createSupplier: 'Nouveau fournisseur',
    cancel: 'Annuler',
    save: 'Enregistrer les modifications',
    saving: 'Enregistrement...',
    close: 'Fermer',
    deleteConfirmTitle: 'Supprimer le produit',
    deleteConfirmDescription:
      "Cette action supprime le produit du compte authentifié et ne peut pas être annulée.",
    deleteConfirmLabel: 'Supprimer',
    deletedSuccess: 'Produit supprimé avec succès.',
    updatedSuccess: 'Produit mis à jour avec succès.',
    updateError: 'Erreur lors de la mise à jour du produit.',
    deleteError: 'Erreur lors de la suppression du produit.',
    reviewFields: 'Vérifiez les champs obligatoires.',
    createdCategory: 'Catégorie créée avec succès.',
    createdSupplier: 'Fournisseur créé avec succès.',
    createCategoryPrompt: 'Saisissez le nom de la nouvelle catégorie',
    createSupplierPrompt: 'Saisissez le nom du nouveau fournisseur',
  },
  es: {
    product: 'Producto',
    sku: 'SKU',
    category: 'Categoría',
    quantity: 'Cantidad',
    cost: 'Precio de costo',
    sale: 'Precio de venta',
    margin: 'Margen',
    status: 'Estado',
    actions: 'Acciones',
    empty: 'No se encontraron productos.',
    noCategory: 'Sin categoría',
    noSupplier: 'Sin proveedor',
    units: 'un.',
    min: 'Min',
    edit: 'Editar producto',
    delete: 'Eliminar producto',
    modalTitle: 'Editar Producto',
    modalDescription: 'Actualiza la información operativa y comercial del producto',
    productPreview: 'Identificación del producto',
    productPreviewHint: 'Vista previa visual basada en el nombre y SKU del artículo',
    fieldName: 'Nombre del Producto *',
    fieldSku: 'SKU *',
    fieldCategory: 'Categoría *',
    fieldSupplier: 'Proveedor *',
    fieldStock: 'Cantidad en Stock *',
    fieldMinStock: 'Stock Mínimo *',
    fieldCostPrice: 'Precio de Costo *',
    fieldSalePrice: 'Precio de Venta *',
    fieldReorderSuggestion: 'Sugerencia de Reposición',
    fieldStorageLocation: 'Ubicación en Inventario',
    fieldNotes: 'Observaciones',
    marginUnit: 'Margen unitario',
    statusCalculated: 'Estado calculado',
    createCategory: 'Nueva categoría',
    createSupplier: 'Nuevo proveedor',
    cancel: 'Cancelar',
    save: 'Guardar Cambios',
    saving: 'Guardando...',
    close: 'Cerrar',
    deleteConfirmTitle: 'Eliminar producto',
    deleteConfirmDescription:
      'Esta acción elimina el producto de la cuenta autenticada y no se puede deshacer.',
    deleteConfirmLabel: 'Eliminar',
    deletedSuccess: 'Producto eliminado con éxito.',
    updatedSuccess: 'Producto actualizado con éxito.',
    updateError: 'Error al actualizar el producto.',
    deleteError: 'Error al eliminar el producto.',
    reviewFields: 'Revisa los campos obligatorios.',
    createdCategory: 'Categoría creada con éxito.',
    createdSupplier: 'Proveedor creado con éxito.',
    createCategoryPrompt: 'Ingresa el nombre de la nueva categoría',
    createSupplierPrompt: 'Ingresa el nombre del nuevo proveedor',
  },
} as const

const initialValues: ProductFormValues = {
  name: '',
  sku: '',
  category: '',
  supplier: '',
  stock: 0,
  minStock: 0,
  costPrice: 0,
  salePrice: 0,
  reorderSuggestion: 0,
  storageLocation: '',
  notes: '',
}

type EditModalState = {
  productId: string
  values: ProductFormValues
} | null

export default function ProductTable({ products }: { products: Product[] }) {
  const { locale } = useI18n()
  const { user } = useAuthUser()
  const { settings } = useUserSettings(user?.uid)
  const { categories, loading: categoriesLoading } = useUserCategories(user?.uid)
  const { suppliers, loading: suppliersLoading } = useUserSuppliers(user?.uid)
  const { showToast } = useToast()
  const { confirm } = useConfirm()

  const copy = copyMap[locale]
  const currency = settings.defaultCurrency || 'BRL'

  const [editModal, setEditModal] = useState<EditModalState>(null)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!editModal) return

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !saving) {
        setEditModal(null)
      }
    }

    window.addEventListener('keydown', onKeyDown)

    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [editModal, saving])

  const errors = useMemo(() => {
    return editModal ? validateProduct(editModal.values) : {}
  }, [editModal])

  async function handleDelete(product: Product) {
    if (!user) return

    const confirmed = await confirm({
      title: copy.deleteConfirmTitle,
      description: copy.deleteConfirmDescription,
      confirmLabel: copy.deleteConfirmLabel,
      tone: 'danger',
    })

    if (!confirmed) return

    try {
      await deleteProduct(user.uid, product.id)
      showToast({ kind: 'success', title: copy.deletedSuccess })
    } catch (error) {
      log('error', 'deleteProduct failed', error)
      showToast({
        kind: 'error',
        title: copy.deleteError,
        description: error instanceof Error ? error.message : undefined,
      })
    }
  }

  function openEditModal(product: Product) {
    setEditModal({
      productId: product.id,
      values: {
        name: product.name,
        sku: product.sku,
        category: product.category || '',
        supplier: product.supplier || '',
        stock: Number(product.stock || 0),
        minStock: Number(product.minStock || 0),
        costPrice: Number(product.costPrice || 0),
        salePrice: Number(product.salePrice || 0),
        reorderSuggestion: Number(product.reorderSuggestion || 0),
        storageLocation: product.storageLocation || '',
        notes: product.notes || '',
      },
    })
  }

  function updateField<K extends keyof ProductFormValues>(
    field: K,
    value: ProductFormValues[K],
  ) {
    setEditModal((prev) =>
      prev
        ? {
            ...prev,
            values: {
              ...prev.values,
              [field]: value,
            },
          }
        : prev,
    )
  }

  async function handleCreateCategory() {
    if (!user) return

    const name = window.prompt(copy.createCategoryPrompt)?.trim()
    if (!name) return

    try {
      await createCategory({ userId: user.uid, name })
      updateField('category', name)
      showToast({ kind: 'success', title: copy.createdCategory })
    } catch (error) {
      showToast({
        kind: 'error',
        title: error instanceof Error ? error.message : copy.updateError,
      })
    }
  }

  async function handleCreateSupplier() {
    if (!user) return

    const name = window.prompt(copy.createSupplierPrompt)?.trim()
    if (!name) return

    try {
      await createSupplier({ userId: user.uid, name })
      updateField('supplier', name)
      showToast({ kind: 'success', title: copy.createdSupplier })
    } catch (error) {
      showToast({
        kind: 'error',
        title: error instanceof Error ? error.message : copy.updateError,
      })
    }
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (!user || !editModal) return

    if (Object.keys(errors).length > 0) {
      showToast({ kind: 'error', title: copy.reviewFields })
      return
    }

    setSaving(true)

    try {
      await updateProduct({
        userId: user.uid,
        productId: editModal.productId,
        ...editModal.values,
      })

      showToast({ kind: 'success', title: copy.updatedSuccess })
      setEditModal(null)
    } catch (error) {
      log('error', 'updateProduct failed', error)
      showToast({
        kind: 'error',
        title: copy.updateError,
        description: error instanceof Error ? error.message : undefined,
      })
    } finally {
      setSaving(false)
    }
  }

  if (products.length === 0) {
    return (
      <div className="rounded-[28px] border border-slate-200 bg-white p-6 text-sm text-slate-500 shadow-sm dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
        {copy.empty}
      </div>
    )
  }

  return (
    <>
      <div className="overflow-hidden rounded-[28px] border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="overflow-x-auto">
          <table className="min-w-[1320px] w-full">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/90 dark:border-slate-800 dark:bg-slate-950/80">
                <th className="px-6 py-5 text-left text-xs font-semibold uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400">
                  {copy.product}
                </th>
                <th className="px-4 py-5 text-left text-xs font-semibold uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400">
                  {copy.sku}
                </th>
                <th className="px-4 py-5 text-left text-xs font-semibold uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400">
                  {copy.category}
                </th>
                <th className="px-4 py-5 text-left text-xs font-semibold uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400">
                  {copy.quantity}
                </th>
                <th className="px-4 py-5 text-left text-xs font-semibold uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400">
                  {copy.cost}
                </th>
                <th className="px-4 py-5 text-left text-xs font-semibold uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400">
                  {copy.sale}
                </th>
                <th className="px-4 py-5 text-left text-xs font-semibold uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400">
                  {copy.margin}
                </th>
                <th className="px-4 py-5 text-left text-xs font-semibold uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400">
                  {copy.status}
                </th>
                <th className="px-4 py-5 text-center text-xs font-semibold uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400">
                  {copy.actions}
                </th>
              </tr>
            </thead>

            <tbody>
              {products.map((product) => {
                const cost = Number(product.costPrice || 0)
                const sale = Number(product.salePrice || 0)
                const marginPercent = sale > 0 ? ((sale - cost) / sale) * 100 : 0
                const initials = product.name
                  .trim()
                  .split(/\s+/)
                  .slice(0, 2)
                  .map((item) => item[0]?.toUpperCase() || '')
                  .join('')

                return (
                  <tr
                    key={product.id}
                    className="border-b border-slate-200 bg-white transition-colors hover:bg-slate-50/70 dark:border-slate-800 dark:bg-slate-900 dark:hover:bg-slate-800/40"
                  >
                    <td className="px-6 py-4 align-middle">
                      <div className="flex items-center gap-3">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-slate-100 text-sm font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                          {initials || <Package2 size={18} />}
                        </div>

                        <div className="min-w-0">
                          <p className="truncate text-[15px] font-semibold text-slate-900 dark:text-slate-100">
                            {product.name}
                          </p>
                          <p className="truncate text-sm text-slate-500 dark:text-slate-400">
                            {product.supplier || copy.noSupplier}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-4 py-4 align-middle text-sm font-medium text-slate-600 dark:text-slate-300">
                      {product.sku}
                    </td>

                    <td className="px-4 py-4 align-middle text-sm font-medium text-slate-700 dark:text-slate-300">
                      {product.category || copy.noCategory}
                    </td>

                    <td className="px-4 py-4 align-middle">
                      <p className="text-[15px] font-semibold text-slate-900 dark:text-slate-100">
                        {product.stock} {copy.units}
                      </p>
                      <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                        {copy.min}: {product.minStock}
                      </p>
                    </td>

                    <td className="px-4 py-4 align-middle text-[15px] font-medium text-slate-900 dark:text-slate-100">
                      {formatCurrency(cost, currency)}
                    </td>

                    <td className="px-4 py-4 align-middle text-[15px] font-medium text-slate-900 dark:text-slate-100">
                      {formatCurrency(sale, currency)}
                    </td>

                    <td className="px-4 py-4 align-middle">
                      <span className="text-[15px] font-semibold text-emerald-600 dark:text-emerald-400">
                        {marginPercent.toFixed(1)}%
                      </span>
                    </td>

                    <td className="px-4 py-4 align-middle">
                      <ProductStatusBadge status={product.status} />
                    </td>

                    <td className="px-4 py-4 align-middle">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          type="button"
                          onClick={() => openEditModal(product)}
                          title={copy.edit}
                          className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-blue-800 dark:hover:bg-blue-950/40 dark:hover:text-blue-300"
                        >
                          <Pencil size={16} />
                        </button>

                        <button
                          type="button"
                          onClick={() => void handleDelete(product)}
                          title={copy.delete}
                          className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:border-rose-300 hover:bg-rose-50 hover:text-rose-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-rose-800 dark:hover:bg-rose-950/40 dark:hover:text-rose-300"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>

      {editModal ? (
        <div className="fixed inset-0 z-[90] flex items-center justify-center bg-slate-950/55 p-4 backdrop-blur-sm">
          <div className="max-h-[92vh] w-full max-w-4xl overflow-hidden rounded-[28px] border border-slate-200 bg-white shadow-2xl dark:border-slate-700 dark:bg-slate-900">
            <div className="flex items-start justify-between gap-4 border-b border-slate-200 px-6 py-5 dark:border-slate-800">
              <div>
                <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
                  {copy.modalTitle}
                </h2>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                  {copy.modalDescription}
                </p>
              </div>

              <button
                type="button"
                onClick={() => !saving && setEditModal(null)}
                aria-label={copy.close}
                className="inline-flex h-10 w-10 items-center justify-center rounded-2xl text-slate-500 transition hover:bg-slate-100 hover:text-slate-700 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="flex max-h-[calc(92vh-92px)] flex-col">
              <div className="flex-1 overflow-y-auto px-6 py-5">
                <div className="space-y-6">
                  <section className="rounded-3xl border border-slate-200 bg-slate-50/70 p-5 dark:border-slate-800 dark:bg-slate-950/60">
                    <div className="grid gap-5 lg:grid-cols-[240px_1fr]">
                      <div>
                        <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                          {copy.productPreview}
                        </p>

                        <div className="mt-3 flex h-[180px] w-full flex-col items-center justify-center rounded-3xl border border-dashed border-slate-300 bg-white text-center dark:border-slate-700 dark:bg-slate-900">
                          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 text-2xl font-bold text-blue-700 dark:bg-blue-950/50 dark:text-blue-300">
                            {editModal.values.name
                              .trim()
                              .split(/\s+/)
                              .slice(0, 2)
                              .map((item) => item[0]?.toUpperCase() || '')
                              .join('') || 'PR'}
                          </div>
                          <p className="mt-4 px-4 text-sm font-medium text-slate-700 dark:text-slate-300">
                            {editModal.values.name || '—'}
                          </p>
                          <p className="mt-1 px-4 text-xs text-slate-500 dark:text-slate-400">
                            {editModal.values.sku || copy.productPreviewHint}
                          </p>
                        </div>
                      </div>

                      <div className="grid gap-4 md:grid-cols-2">
                        <Field label={copy.fieldName} error={errors.name}>
                          <Input
                            value={editModal.values.name}
                            onChange={(e) => updateField('name', e.target.value)}
                            placeholder="Notebook Dell Inspiron 15"
                          />
                        </Field>

                        <Field label={copy.fieldSku} error={errors.sku}>
                          <Input
                            value={editModal.values.sku}
                            onChange={(e) => updateField('sku', e.target.value)}
                            placeholder="NB-DELL-001"
                          />
                        </Field>

                        <div className="space-y-2">
                          <div className="flex items-center justify-between gap-3">
                            <label className="text-sm font-medium text-slate-700 dark:text-slate-300">
                              {copy.fieldCategory}
                            </label>
                            <button
                              type="button"
                              onClick={() => void handleCreateCategory()}
                              className="text-xs font-semibold text-blue-600 transition hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300"
                            >
                              {copy.createCategory}
                            </button>
                          </div>

                          <Select
                            value={editModal.values.category}
                            onChange={(e) => updateField('category', e.target.value)}
                          >
                            <option value="">
                              {categoriesLoading ? '...' : copy.noCategory}
                            </option>
                            {categories.map((item) => (
                              <option key={item.id} value={item.name}>
                                {item.name}
                              </option>
                            ))}
                          </Select>
                          {errors.category ? (
                            <p className="text-xs font-medium text-rose-600 dark:text-rose-400">
                              {errors.category}
                            </p>
                          ) : null}
                        </div>

                        <div className="space-y-2">
                          <div className="flex items-center justify-between gap-3">
                            <label className="text-sm font-medium text-slate-700 dark:text-slate-300">
                              {copy.fieldSupplier}
                            </label>
                            <button
                              type="button"
                              onClick={() => void handleCreateSupplier()}
                              className="text-xs font-semibold text-blue-600 transition hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300"
                            >
                              {copy.createSupplier}
                            </button>
                          </div>

                          <Select
                            value={editModal.values.supplier}
                            onChange={(e) => updateField('supplier', e.target.value)}
                          >
                            <option value="">
                              {suppliersLoading ? '...' : copy.noSupplier}
                            </option>
                            {suppliers.map((item) => (
                              <option key={item.id} value={item.name}>
                                {item.name}
                              </option>
                            ))}
                          </Select>
                          {errors.supplier ? (
                            <p className="text-xs font-medium text-rose-600 dark:text-rose-400">
                              {errors.supplier}
                            </p>
                          ) : null}
                        </div>

                        <Field label={copy.fieldStock} error={errors.stock}>
                          <Input
                            type="number"
                            min={0}
                            value={editModal.values.stock}
                            onChange={(e) => updateField('stock', Number(e.target.value))}
                          />
                        </Field>

                        <Field label={copy.fieldMinStock} error={errors.minStock}>
                          <Input
                            type="number"
                            min={0}
                            value={editModal.values.minStock}
                            onChange={(e) => updateField('minStock', Number(e.target.value))}
                          />
                        </Field>

                        <Field label={copy.fieldCostPrice} error={errors.costPrice}>
                          <Input
                            type="number"
                            min={0}
                            step="0.01"
                            value={editModal.values.costPrice}
                            onChange={(e) => updateField('costPrice', Number(e.target.value))}
                          />
                        </Field>

                        <Field
                          label={copy.fieldSalePrice}
                          error={errors.salePrice}
                          hint={`${copy.marginUnit}: ${formatCurrency(
                            Math.max(
                              Number(editModal.values.salePrice || 0) -
                                Number(editModal.values.costPrice || 0),
                              0,
                            ),
                            currency,
                          )}`}
                        >
                          <Input
                            type="number"
                            min={0}
                            step="0.01"
                            value={editModal.values.salePrice}
                            onChange={(e) => updateField('salePrice', Number(e.target.value))}
                          />
                        </Field>

                        <Field
                          label={copy.fieldReorderSuggestion}
                          error={errors.reorderSuggestion}
                        >
                          <Input
                            type="number"
                            min={0}
                            value={editModal.values.reorderSuggestion}
                            onChange={(e) =>
                              updateField('reorderSuggestion', Number(e.target.value))
                            }
                          />
                        </Field>

                        <Field label={copy.statusCalculated}>
                          <div className="flex h-[42px] items-center rounded-lg border border-slate-200 bg-slate-50 px-4 dark:border-slate-700 dark:bg-slate-800">
                            <ProductStatusBadge
                              status={getProductStatus(
                                Number(editModal.values.stock || 0),
                                Number(editModal.values.minStock || 0),
                              )}
                            />
                          </div>
                        </Field>

                        <div className="md:col-span-2">
                          <Field label={copy.fieldStorageLocation}>
                            <Input
                              value={editModal.values.storageLocation}
                              onChange={(e) =>
                                updateField('storageLocation', e.target.value)
                              }
                              placeholder="Rua A / Prateleira 3 / Box 08"
                            />
                          </Field>
                        </div>

                        <div className="md:col-span-2">
                          <Field label={copy.fieldNotes}>
                            <TextArea
                              rows={4}
                              value={editModal.values.notes}
                              onChange={(e) => updateField('notes', e.target.value)}
                              placeholder="Informações operacionais, lote, prioridade de compra, observações do item..."
                            />
                          </Field>
                        </div>
                      </div>
                    </div>
                  </section>
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 border-t border-slate-200 px-6 py-4 dark:border-slate-800">
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => setEditModal(null)}
                  disabled={saving}
                  className="rounded-2xl"
                >
                  {copy.cancel}
                </Button>

                <Button
                  type="submit"
                  disabled={saving}
                  leftIcon={<Save size={16} />}
                  className="rounded-2xl px-5"
                >
                  {saving ? copy.saving : copy.save}
                </Button>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </>
  )
}