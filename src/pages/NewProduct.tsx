import { ArrowLeft } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import ProductForm from '../components/products/ProductForm'
import { useToast } from '../components/providers/ToastProvider'
import { Button } from '../components/ui/Button'
import { PageHeader } from '../components/ui/PageHeader'
import { useAuthUser } from '../hooks/useAuthUser'
import { useUserCategories } from '../hooks/useUserCategories'
import { useUserSettings } from '../hooks/useUserSettings'
import { useUserSuppliers } from '../hooks/useUserSuppliers'
import { createCategory } from '../services/categories'
import { createProduct } from '../services/products'
import { createSupplier } from '../services/suppliers'
import type { ProductFormValues } from '../types/product'
import { log } from '../utils/logger'
import { validateProduct } from '../utils/validation'

const initialValues: ProductFormValues = { name: '', sku: '', category: '', supplier: '', stock: 0, minStock: 0, costPrice: 0, salePrice: 0, reorderSuggestion: 0, storageLocation: '', notes: '' }

export default function NewProduct() {
  const navigate = useNavigate()
  const { user } = useAuthUser()
  const { settings } = useUserSettings(user?.uid)
  const { categories, loading: categoriesLoading } = useUserCategories(user?.uid)
  const { suppliers, loading: suppliersLoading } = useUserSuppliers(user?.uid)
  const { showToast } = useToast()
  const [values, setValues] = useState<ProductFormValues>({ ...initialValues, minStock: settings.defaultMinStock, reorderSuggestion: settings.defaultMinStock })
  const [newCategory, setNewCategory] = useState('')
  const [newSupplier, setNewSupplier] = useState('')
  const [saving, setSaving] = useState(false)
  const errors = useMemo(() => validateProduct(values), [values])
  function onChange<K extends keyof ProductFormValues>(field: K, value: ProductFormValues[K]) { setValues((prev) => ({ ...prev, [field]: value })) }
  async function handleCreateCategory() {
    if (!user || !newCategory.trim()) return
    try { await createCategory({ userId: user.uid, name: newCategory.trim() }); setValues((prev) => ({ ...prev, category: newCategory.trim() })); setNewCategory(''); showToast({ kind: 'success', title: 'Categoria criada com sucesso.' }) }
    catch (error) { log('error', 'createCategory failed', error); showToast({ kind: 'error', title: error instanceof Error ? error.message : 'Erro ao criar categoria.' }) }
  }
  async function handleCreateSupplier() {
    if (!user || !newSupplier.trim()) return
    try { await createSupplier({ userId: user.uid, name: newSupplier.trim() }); setValues((prev) => ({ ...prev, supplier: newSupplier.trim() })); setNewSupplier(''); showToast({ kind: 'success', title: 'Fornecedor criado com sucesso.' }) }
    catch (error) { log('error', 'createSupplier failed', error); showToast({ kind: 'error', title: error instanceof Error ? error.message : 'Erro ao criar fornecedor.' }) }
  }
  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!user) return
    const hasErrors = Object.keys(errors).length > 0
    if (hasErrors) return showToast({ kind: 'error', title: 'Revise os campos obrigatórios e regras de negócio.' })
    setSaving(true)
    try { await createProduct({ userId: user.uid, ...values }); showToast({ kind: 'success', title: 'Produto cadastrado com sucesso.' }); navigate('/products') }
    catch (error) { log('error', 'createProduct failed', error); showToast({ kind: 'error', title: error instanceof Error ? error.message : 'Erro ao cadastrar produto.' }) }
    finally { setSaving(false) }
  }
  return <div className='space-y-6'><PageHeader title='Novo Produto' description='Cadastre um item com consistência operacional, margem e parâmetros de reposição.' eyebrow={<button onClick={() => navigate('/products')} className='mb-3 inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'><ArrowLeft size={16} />Voltar para produtos</button>} actions={<Button variant='secondary' onClick={() => navigate('/products')}>Cancelar</Button>} /><ProductForm values={values} errors={errors} categories={categories} suppliers={suppliers} categoriesLoading={categoriesLoading} suppliersLoading={suppliersLoading} saving={saving} onChange={onChange} onSubmit={handleSubmit} onCreateCategory={handleCreateCategory} onCreateSupplier={handleCreateSupplier} newCategory={newCategory} setNewCategory={setNewCategory} newSupplier={newSupplier} setNewSupplier={setNewSupplier} submitLabel='Cadastrar produto' /></div>
}
