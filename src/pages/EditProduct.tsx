import { ArrowLeft } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import ProductForm from '../components/products/ProductForm'
import { useToast } from '../components/providers/ToastProvider'
import { Button } from '../components/ui/Button'
import { LoadingState } from '../components/ui/States'
import { PageHeader } from '../components/ui/PageHeader'
import { useAuthUser } from '../hooks/useAuthUser'
import { useUserCategories } from '../hooks/useUserCategories'
import { useUserSuppliers } from '../hooks/useUserSuppliers'
import { createCategory } from '../services/categories'
import { getProductById, updateProduct } from '../services/products'
import { createSupplier } from '../services/suppliers'
import type { ProductFormValues } from '../types/product'
import { log } from '../utils/logger'
import { validateProduct } from '../utils/validation'

const initialValues: ProductFormValues = { name: '', sku: '', category: '', supplier: '', stock: 0, minStock: 0, costPrice: 0, salePrice: 0, reorderSuggestion: 0, storageLocation: '', notes: '' }

export default function EditProduct() {
  const navigate = useNavigate(); const { id } = useParams(); const { user } = useAuthUser(); const { showToast } = useToast()
  const { categories, loading: categoriesLoading } = useUserCategories(user?.uid)
  const { suppliers, loading: suppliersLoading } = useUserSuppliers(user?.uid)
  const [values, setValues] = useState<ProductFormValues>(initialValues)
  const [newCategory, setNewCategory] = useState(''); const [newSupplier, setNewSupplier] = useState(''); const [saving, setSaving] = useState(false); const [loadingProduct, setLoadingProduct] = useState(true)
  const errors = useMemo(() => validateProduct(values), [values])
  useEffect(() => { async function load() { if (!user || !id) return; try { const product = await getProductById(user.uid, id); if (!product) { showToast({ kind: 'error', title: 'Produto não encontrado.' }); navigate('/products'); return } setValues({ name: product.name, sku: product.sku, category: product.category, supplier: product.supplier, stock: Number(product.stock), minStock: Number(product.minStock), costPrice: Number(product.costPrice), salePrice: Number(product.salePrice), reorderSuggestion: Number(product.reorderSuggestion || 0), storageLocation: product.storageLocation || '', notes: product.notes || '' }) } catch (error) { log('error', 'loadProduct failed', error); showToast({ kind: 'error', title: 'Erro ao carregar produto.' }) } finally { setLoadingProduct(false) } } void load() }, [id, navigate, showToast, user])
  function onChange<K extends keyof ProductFormValues>(field: K, value: ProductFormValues[K]) { setValues((prev) => ({ ...prev, [field]: value })) }
  async function handleCreateCategory() { if (!user || !newCategory.trim()) return; try { await createCategory({ userId: user.uid, name: newCategory }); setValues((prev) => ({ ...prev, category: newCategory.trim() })); setNewCategory(''); showToast({ kind: 'success', title: 'Categoria criada com sucesso.' }) } catch (error) { showToast({ kind: 'error', title: error instanceof Error ? error.message : 'Erro ao criar categoria.' }) } }
  async function handleCreateSupplier() { if (!user || !newSupplier.trim()) return; try { await createSupplier({ userId: user.uid, name: newSupplier }); setValues((prev) => ({ ...prev, supplier: newSupplier.trim() })); setNewSupplier(''); showToast({ kind: 'success', title: 'Fornecedor criado com sucesso.' }) } catch (error) { showToast({ kind: 'error', title: error instanceof Error ? error.message : 'Erro ao criar fornecedor.' }) } }
  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) { e.preventDefault(); if (!user || !id) return; if (Object.keys(errors).length > 0) return showToast({ kind: 'error', title: 'Revise os campos obrigatórios.' }); setSaving(true); try { await updateProduct({ userId: user.uid, productId: id, ...values }); showToast({ kind: 'success', title: 'Produto atualizado com sucesso.' }); navigate('/products') } catch (error) { log('error', 'updateProduct failed', error); showToast({ kind: 'error', title: error instanceof Error ? error.message : 'Erro ao atualizar produto.' }) } finally { setSaving(false) } }
  if (loadingProduct) return <LoadingState message='Carregando produto...' />
  return <div className='space-y-6'><PageHeader title='Editar Produto' description='Ajuste parâmetros comerciais, estoque e política de reposição.' eyebrow={<button onClick={() => navigate('/products')} className='mb-3 inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'><ArrowLeft size={16} />Voltar para produtos</button>} actions={<Button variant='secondary' onClick={() => navigate('/products')}>Cancelar</Button>} /><ProductForm values={values} errors={errors} categories={categories} suppliers={suppliers} categoriesLoading={categoriesLoading} suppliersLoading={suppliersLoading} saving={saving} onChange={onChange} onSubmit={handleSubmit} onCreateCategory={handleCreateCategory} onCreateSupplier={handleCreateSupplier} newCategory={newCategory} setNewCategory={setNewCategory} newSupplier={newSupplier} setNewSupplier={setNewSupplier} submitLabel='Salvar alterações' /></div>
}
