import { useMemo, useState } from 'react'
import { Mail, MoreVertical, Phone, Plus, Search, Boxes, CheckCircle2, XCircle } from 'lucide-react'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { Input } from '../components/ui/Field'
import { EmptyState, LoadingState } from '../components/ui/States'
import { useAuthUser } from '../hooks/useAuthUser'
import { useUserProducts } from '../hooks/useUserProducts'
import { useUserSuppliers } from '../hooks/useUserSuppliers'
import { useConfirm } from '../components/providers/ConfirmProvider'
import { useToast } from '../components/providers/ToastProvider'
import {
  createSupplier,
  deleteSupplier,
  updateSupplier,
} from '../services/suppliers'
import type { ReferenceItem } from '../types/reference'
import { validateRequiredName } from '../utils/validation'
import { useI18n } from '../components/providers/I18nProvider'

type SupplierFormState = {
  name: string
  contactName: string
  email: string
  phone: string
}

type SupplierWithStats = ReferenceItem & {
  productCount: number
}

const EMPTY_FORM: SupplierFormState = {
  name: '',
  contactName: '',
  email: '',
  phone: '',
}

const copyMap = {
  pt: {
    title: 'Fornecedores',
    description: 'Gerencie parceiros de fornecimento vinculados à conta logada',
    addSupplier: 'Adicionar Fornecedor',
    editSupplier: 'Editar fornecedor',
    newSupplier: 'Novo fornecedor',
    firebaseInfo: 'Os dados serão salvos no Firebase da conta autenticada.',
    supplierName: 'Nome da empresa',
    contactName: 'Nome do contato',
    email: 'E-mail',
    phone: 'Telefone',
    saveChanges: 'Salvar alterações',
    saveSupplier: 'Salvar fornecedor',
    cancel: 'Cancelar',
    searchTop: 'Buscar produtos, SKU, categorias...',
    searchSupplier: 'Buscar fornecedor...',
    noSuppliers: 'Nenhum fornecedor encontrado',
    noSuppliersDescription: 'Cadastre fornecedores ou ajuste a busca para localizar registros.',
    totalSuppliers: 'Total de Fornecedores',
    activeSuppliers: 'Fornecedores Ativos',
    registeredProducts: 'Produtos Cadastrados',
    averageProducts: 'Média de Produtos',
    noContact: 'Contato não informado',
    noEmail: 'E-mail não informado',
    noPhone: 'Telefone não informado',
    productsLabel: 'produto',
    productsLabelPlural: 'produtos',
    details: 'Ver detalhes',
    delete: 'Excluir',
    createdSuccess: 'Fornecedor criado com sucesso.',
    updatedSuccess: 'Fornecedor atualizado com sucesso.',
    deletedSuccess: 'Fornecedor excluído com sucesso.',
    createError: 'Erro ao criar fornecedor.',
    updateError: 'Erro ao atualizar fornecedor.',
    deleteError: 'Erro ao excluir fornecedor.',
    linkedProductsError: 'Existem produtos vinculados a esse fornecedor.',
    deleteTitle: 'Excluir fornecedor',
    deleteDescription: 'Deseja realmente excluir o fornecedor',
    requiredName: 'Informe o nome do fornecedor.',
    validEmail: 'Informe um e-mail válido.',
    validPhone: 'Informe um telefone válido com DDD.',
    active: 'Ativo',
    inactive: 'Inativo',
    stats: 'Estatísticas',
  },
  en: {
    title: 'Suppliers',
    description: 'Manage supply partners linked to the logged-in account',
    addSupplier: 'Add Supplier',
    editSupplier: 'Edit supplier',
    newSupplier: 'New supplier',
    firebaseInfo: 'Data will be saved to the authenticated account Firebase.',
    supplierName: 'Company name',
    contactName: 'Contact name',
    email: 'Email',
    phone: 'Phone',
    saveChanges: 'Save changes',
    saveSupplier: 'Save supplier',
    cancel: 'Cancel',
    searchTop: 'Search products, SKU, categories...',
    searchSupplier: 'Search supplier...',
    noSuppliers: 'No suppliers found',
    noSuppliersDescription: 'Register suppliers or adjust the search to find records.',
    totalSuppliers: 'Total Suppliers',
    activeSuppliers: 'Active Suppliers',
    registeredProducts: 'Registered Products',
    averageProducts: 'Average Products',
    noContact: 'Contact not provided',
    noEmail: 'Email not provided',
    noPhone: 'Phone not provided',
    productsLabel: 'product',
    productsLabelPlural: 'products',
    details: 'View details',
    delete: 'Delete',
    createdSuccess: 'Supplier created successfully.',
    updatedSuccess: 'Supplier updated successfully.',
    deletedSuccess: 'Supplier deleted successfully.',
    createError: 'Error creating supplier.',
    updateError: 'Error updating supplier.',
    deleteError: 'Error deleting supplier.',
    linkedProductsError: 'There are products linked to this supplier.',
    deleteTitle: 'Delete supplier',
    deleteDescription: 'Do you really want to delete the supplier',
    requiredName: 'Enter the supplier name.',
    validEmail: 'Enter a valid email.',
    validPhone: 'Enter a valid phone number with area code.',
    active: 'Active',
    inactive: 'Inactive',
    stats: 'Statistics',
  },
  fr: {
    title: 'Fournisseurs',
    description: 'Gérez les partenaires fournisseurs liés au compte connecté',
    addSupplier: 'Ajouter un fournisseur',
    editSupplier: 'Modifier le fournisseur',
    newSupplier: 'Nouveau fournisseur',
    firebaseInfo: 'Les données seront enregistrées dans Firebase du compte authentifié.',
    supplierName: "Nom de l'entreprise",
    contactName: 'Nom du contact',
    email: 'E-mail',
    phone: 'Téléphone',
    saveChanges: 'Enregistrer les modifications',
    saveSupplier: 'Enregistrer le fournisseur',
    cancel: 'Annuler',
    searchTop: 'Rechercher produits, SKU, catégories...',
    searchSupplier: 'Rechercher fournisseur...',
    noSuppliers: 'Aucun fournisseur trouvé',
    noSuppliersDescription: 'Enregistrez des fournisseurs ou ajustez la recherche.',
    totalSuppliers: 'Total Fournisseurs',
    activeSuppliers: 'Fournisseurs Actifs',
    registeredProducts: 'Produits Enregistrés',
    averageProducts: 'Moyenne de Produits',
    noContact: 'Contact non informé',
    noEmail: 'E-mail non informé',
    noPhone: 'Téléphone non informé',
    productsLabel: 'produit',
    productsLabelPlural: 'produits',
    details: 'Voir les détails',
    delete: 'Supprimer',
    createdSuccess: 'Fournisseur créé avec succès.',
    updatedSuccess: 'Fournisseur mis à jour avec succès.',
    deletedSuccess: 'Fournisseur supprimé avec succès.',
    createError: 'Erreur lors de la création du fournisseur.',
    updateError: 'Erreur lors de la mise à jour du fournisseur.',
    deleteError: 'Erreur lors de la suppression du fournisseur.',
    linkedProductsError: 'Des produits sont liés à ce fournisseur.',
    deleteTitle: 'Supprimer le fournisseur',
    deleteDescription: 'Voulez-vous vraiment supprimer le fournisseur',
    requiredName: 'Renseignez le nom du fournisseur.',
    validEmail: 'Renseignez un e-mail valide.',
    validPhone: 'Renseignez un téléphone valide avec indicatif.',
    active: 'Actif',
    inactive: 'Inactif',
    stats: 'Statistiques',
  },
  es: {
    title: 'Proveedores',
    description: 'Gestiona socios de suministro vinculados a la cuenta activa',
    addSupplier: 'Agregar proveedor',
    editSupplier: 'Editar proveedor',
    newSupplier: 'Nuevo proveedor',
    firebaseInfo: 'Los datos se guardarán en Firebase de la cuenta autenticada.',
    supplierName: 'Nombre de la empresa',
    contactName: 'Nombre del contacto',
    email: 'Correo',
    phone: 'Teléfono',
    saveChanges: 'Guardar cambios',
    saveSupplier: 'Guardar proveedor',
    cancel: 'Cancelar',
    searchTop: 'Buscar productos, SKU, categorías...',
    searchSupplier: 'Buscar proveedor...',
    noSuppliers: 'No se encontraron proveedores',
    noSuppliersDescription: 'Registra proveedores o ajusta la búsqueda.',
    totalSuppliers: 'Total de Proveedores',
    activeSuppliers: 'Proveedores Activos',
    registeredProducts: 'Productos Registrados',
    averageProducts: 'Promedio de Productos',
    noContact: 'Contacto no informado',
    noEmail: 'Correo no informado',
    noPhone: 'Teléfono no informado',
    productsLabel: 'producto',
    productsLabelPlural: 'productos',
    details: 'Ver detalles',
    delete: 'Eliminar',
    createdSuccess: 'Proveedor creado con éxito.',
    updatedSuccess: 'Proveedor actualizado con éxito.',
    deletedSuccess: 'Proveedor eliminado con éxito.',
    createError: 'Error al crear proveedor.',
    updateError: 'Error al actualizar proveedor.',
    deleteError: 'Error al eliminar proveedor.',
    linkedProductsError: 'Hay productos vinculados a este proveedor.',
    deleteTitle: 'Eliminar proveedor',
    deleteDescription: '¿Realmente deseas eliminar el proveedor',
    requiredName: 'Ingresa el nombre del proveedor.',
    validEmail: 'Ingresa un correo válido.',
    validPhone: 'Ingresa un teléfono válido con código de área.',
    active: 'Activo',
    inactive: 'Inactivo',
    stats: 'Estadísticas',
  },
} as const

function normalizeText(value: string) {
  return value.trim().toLowerCase()
}

function getSupplierInitial(name: string) {
  const cleaned = name.trim()
  return cleaned ? cleaned.charAt(0).toUpperCase() : 'F'
}

function validateEmail(email: string, invalidMessage: string) {
  if (!email.trim()) return ''
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return emailRegex.test(email.trim()) ? '' : invalidMessage
}

function validatePhone(phone: string, invalidMessage: string) {
  if (!phone.trim()) return ''
  const digits = phone.replace(/\D/g, '')
  return digits.length >= 10 ? '' : invalidMessage
}

export default function Suppliers() {
  const { locale } = useI18n()
  const copy = copyMap[locale]
  const { user } = useAuthUser()
  const { suppliers, loading } = useUserSuppliers(user?.uid)
  const { products } = useUserProducts(user?.uid)
  const { confirm } = useConfirm()
  const { showToast } = useToast()

  const [search, setSearch] = useState('')
  const [isCreating, setIsCreating] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [form, setForm] = useState<SupplierFormState>(EMPTY_FORM)

  const suppliersWithStats = useMemo<SupplierWithStats[]>(() => {
    return suppliers.map((supplier) => {
      const productCount = products.filter(
        (product) =>
          normalizeText(product.supplier || '') === normalizeText(supplier.name),
      ).length

      return {
        ...supplier,
        productCount,
      }
    })
  }, [products, suppliers])

  const filteredSuppliers = useMemo(() => {
    const term = normalizeText(search)

    if (!term) {
      return suppliersWithStats
    }

    return suppliersWithStats.filter((supplier) =>
      [
        supplier.name,
        supplier.contactName || '',
        supplier.email || '',
        supplier.phone || '',
      ]
        .join(' ')
        .toLowerCase()
        .includes(term),
    )
  }, [search, suppliersWithStats])

  const totalSuppliers = suppliersWithStats.length
  const activeSuppliers = suppliersWithStats.filter(
    (supplier) => supplier.isActive !== false,
  ).length
  const registeredProducts = products.length
  const averageProducts =
    totalSuppliers > 0 ? registeredProducts / totalSuppliers : 0

  function fillForm(supplier?: ReferenceItem) {
    if (!supplier) {
      setForm(EMPTY_FORM)
      return
    }

    setForm({
      name: supplier.name || '',
      contactName: supplier.contactName || '',
      email: supplier.email || '',
      phone: supplier.phone || '',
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

  function startEdit(supplier: ReferenceItem) {
    setIsCreating(false)
    setEditingId(supplier.id)
    fillForm(supplier)
  }

  function updateFormField<K extends keyof SupplierFormState>(
    field: K,
    value: SupplierFormState[K],
  ) {
    setForm((current) => ({
      ...current,
      [field]: value,
    }))
  }

  async function handleCreateSupplier() {
    if (!user) return

    const nameError = validateRequiredName(form.name, copy.requiredName)
    if (nameError) {
      showToast({ kind: 'error', title: copy.requiredName })
      return
    }

    const emailError = validateEmail(form.email, copy.validEmail)
    if (emailError) {
      showToast({ kind: 'error', title: emailError })
      return
    }

    const phoneError = validatePhone(form.phone, copy.validPhone)
    if (phoneError) {
      showToast({ kind: 'error', title: phoneError })
      return
    }

    try {
      await createSupplier({
        userId: user.uid,
        name: form.name,
        contactName: form.contactName,
        email: form.email,
        phone: form.phone,
        isActive: true,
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

  async function handleUpdateSupplier() {
    if (!user || !editingId) return

    const nameError = validateRequiredName(form.name, copy.requiredName)
    if (nameError) {
      showToast({ kind: 'error', title: copy.requiredName })
      return
    }

    const emailError = validateEmail(form.email, copy.validEmail)
    if (emailError) {
      showToast({ kind: 'error', title: emailError })
      return
    }

    const phoneError = validatePhone(form.phone, copy.validPhone)
    if (phoneError) {
      showToast({ kind: 'error', title: phoneError })
      return
    }

    try {
      await updateSupplier({
        userId: user.uid,
        supplierId: editingId,
        name: form.name,
        contactName: form.contactName,
        email: form.email,
        phone: form.phone,
        isActive: true,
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

  async function handleDeleteSupplier(supplier: SupplierWithStats) {
    if (!user) return

    const hasLinkedProducts = products.some(
      (product) =>
        normalizeText(product.supplier || '') === normalizeText(supplier.name),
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
      description: `${copy.deleteDescription} "${supplier.name}"?`,
      confirmLabel: copy.delete,
      tone: 'danger',
    })

    if (!confirmed) return

    try {
      await deleteSupplier(user.uid, supplier.id)

      showToast({
        kind: 'success',
        title: copy.deletedSuccess,
      })

      if (editingId === supplier.id) {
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
            {copy.addSupplier}
          </Button>
        </div>
      </div>

      {(isCreating || editingId) && (
        <Card className="space-y-5">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
                {editingId ? copy.editSupplier : copy.newSupplier}
              </h2>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                {copy.firebaseInfo}
              </p>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <Input
              value={form.name}
              onChange={(event) => updateFormField('name', event.target.value)}
              placeholder={copy.supplierName}
              className="h-12 rounded-xl"
            />

            <Input
              value={form.contactName}
              onChange={(event) =>
                updateFormField('contactName', event.target.value)
              }
              placeholder={copy.contactName}
              className="h-12 rounded-xl"
            />

            <Input
              value={form.email}
              onChange={(event) => updateFormField('email', event.target.value)}
              placeholder={copy.email}
              className="h-12 rounded-xl"
            />

            <Input
              value={form.phone}
              onChange={(event) => updateFormField('phone', event.target.value)}
              placeholder={copy.phone}
              className="h-12 rounded-xl"
            />
          </div>

          <div className="flex flex-wrap gap-3">
            {editingId ? (
              <Button onClick={() => void handleUpdateSupplier()}>
                {copy.saveChanges}
              </Button>
            ) : (
              <Button onClick={() => void handleCreateSupplier()}>
                {copy.saveSupplier}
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
            placeholder={copy.searchSupplier}
            className="h-12 rounded-xl border-slate-200 bg-slate-50 pl-11 text-sm dark:border-slate-700 dark:bg-slate-800"
          />
        </div>
      </Card>

      {filteredSuppliers.length === 0 ? (
        <EmptyState
          title={copy.noSuppliers}
          description={copy.noSuppliersDescription}
        />
      ) : (
        <div className="grid gap-5 xl:grid-cols-3">
          {filteredSuppliers.map((supplier) => (
            <Card key={supplier.id} className="p-6">
              <div className="flex items-start justify-between gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-lg font-semibold text-blue-600 dark:bg-blue-950/30 dark:text-blue-300">
                  {getSupplierInitial(supplier.name)}
                </div>

                <button
                  type="button"
                  className="rounded-lg p-2 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800 dark:hover:text-slate-300"
                  onClick={() =>
                    editingId === supplier.id
                      ? resetForm()
                      : startEdit(supplier)
                  }
                >
                  <MoreVertical className="h-5 w-5" />
                </button>
              </div>

              <div className="mt-5">
                <div className="flex items-center gap-2">
                  <h3 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
                    {supplier.name}
                  </h3>
                  {supplier.isActive === false ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                      <XCircle className="h-3.5 w-3.5" />
                      {copy.inactive}
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-300">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      {copy.active}
                    </span>
                  )}
                </div>

                <p className="mt-2 text-base text-slate-500 dark:text-slate-400">
                  {supplier.contactName || copy.noContact}
                </p>
              </div>

              <div className="mt-5 space-y-3">
                <div className="flex items-center gap-3 text-sm text-slate-600 dark:text-slate-300">
                  <Mail className="h-4 w-4 text-slate-400" />
                  <span>{supplier.email || copy.noEmail}</span>
                </div>

                <div className="flex items-center gap-3 text-sm text-slate-600 dark:text-slate-300">
                  <Phone className="h-4 w-4 text-slate-400" />
                  <span>{supplier.phone || copy.noPhone}</span>
                </div>
              </div>

              <div className="mt-6 border-t border-slate-200 pt-5 dark:border-slate-800">
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
                    <Boxes className="h-4 w-4" />
                    <span>
                      {supplier.productCount}{' '}
                      {supplier.productCount === 1
                        ? copy.productsLabel
                        : copy.productsLabelPlural}
                    </span>
                  </div>

                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      className="text-sm font-semibold text-blue-600 transition-colors hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300"
                      onClick={() => startEdit(supplier)}
                    >
                      {copy.details}
                    </button>

                    <button
                      type="button"
                      className="text-sm font-semibold text-rose-600 transition-colors hover:text-rose-700 dark:text-rose-400 dark:hover:text-rose-300"
                      onClick={() => void handleDeleteSupplier(supplier)}
                    >
                      {copy.delete}
                    </button>
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Card>
        <div>
          <h2 className="text-3xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
            {copy.stats}
          </h2>
        </div>

        <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <div className="rounded-2xl bg-slate-100 p-5 dark:bg-slate-800/80">
            <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
              {copy.totalSuppliers}
            </p>
            <p className="mt-3 text-4xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
              {totalSuppliers}
            </p>
          </div>

          <div className="rounded-2xl bg-emerald-50 p-5 dark:bg-emerald-950/20">
            <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
              {copy.activeSuppliers}
            </p>
            <p className="mt-3 text-4xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
              {activeSuppliers}
            </p>
          </div>

          <div className="rounded-2xl bg-violet-50 p-5 dark:bg-violet-950/20">
            <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
              {copy.registeredProducts}
            </p>
            <p className="mt-3 text-4xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
              {registeredProducts}
            </p>
          </div>

          <div className="rounded-2xl bg-amber-50 p-5 dark:bg-amber-950/20">
            <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
              {copy.averageProducts}
            </p>
            <p className="mt-3 text-4xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
              {averageProducts.toFixed(1)}
            </p>
          </div>
        </div>
      </Card>
    </div>
  )
}