import { Plus } from 'lucide-react'
import type { ProductFormValues } from '../../types/product'
import type { ReferenceItem } from '../../types/reference'
import { Button } from '../ui/Button'
import { Card } from '../ui/Card'
import { Field, Input, Select, TextArea } from '../ui/Field'

type Props = {
  values: ProductFormValues
  errors: Partial<Record<keyof ProductFormValues, string>>
  categories: ReferenceItem[]
  suppliers: ReferenceItem[]
  categoriesLoading?: boolean
  suppliersLoading?: boolean
  saving?: boolean
  onChange: <K extends keyof ProductFormValues>(field: K, value: ProductFormValues[K]) => void
  onSubmit: (e: React.FormEvent<HTMLFormElement>) => void
  onCreateCategory: () => void
  onCreateSupplier: () => void
  newCategory: string
  setNewCategory: (value: string) => void
  newSupplier: string
  setNewSupplier: (value: string) => void
  submitLabel: string
}

export default function ProductForm(props: Props) {
  const { values, errors, categories, suppliers, categoriesLoading, suppliersLoading, saving, onChange, onSubmit, onCreateCategory, onCreateSupplier, newCategory, setNewCategory, newSupplier, setNewSupplier, submitLabel } = props
  const margin = Number(values.salePrice) - Number(values.costPrice)
  return <form onSubmit={onSubmit} className='space-y-6'><Card><div className='grid gap-4 md:grid-cols-2 xl:grid-cols-3'><Field label='Nome do produto' error={errors.name}><Input value={values.name} onChange={(e) => onChange('name', e.target.value)} placeholder='Ex: Teclado Mecânico RGB' /></Field><Field label='SKU' error={errors.sku}><Input value={values.sku} onChange={(e) => onChange('sku', e.target.value)} placeholder='Ex: TEC-001' /></Field><Field label='Categoria' error={errors.category}><Select value={values.category} onChange={(e) => onChange('category', e.target.value)}><option value=''>{categoriesLoading ? 'Carregando categorias...' : 'Selecione uma categoria'}</option>{categories.map((item) => <option key={item.id} value={item.name}>{item.name}</option>)}</Select></Field><Field label='Fornecedor' error={errors.supplier}><Select value={values.supplier} onChange={(e) => onChange('supplier', e.target.value)}><option value=''>{suppliersLoading ? 'Carregando fornecedores...' : 'Selecione um fornecedor'}</option>{suppliers.map((item) => <option key={item.id} value={item.name}>{item.name}</option>)}</Select></Field><Field label='Estoque atual' error={errors.stock}><Input type='number' min={0} value={values.stock} onChange={(e) => onChange('stock', Number(e.target.value))} /></Field><Field label='Estoque mínimo' error={errors.minStock}><Input type='number' min={0} value={values.minStock} onChange={(e) => onChange('minStock', Number(e.target.value))} /></Field><Field label='Custo unitário' error={errors.costPrice}><Input type='number' min={0} step='0.01' value={values.costPrice} onChange={(e) => onChange('costPrice', Number(e.target.value))} /></Field><Field label='Preço de venda' error={errors.salePrice} hint={`Margem unitária estimada: ${margin.toFixed(2)}`}><Input type='number' min={0} step='0.01' value={values.salePrice} onChange={(e) => onChange('salePrice', Number(e.target.value))} /></Field><Field label='Sugestão de reposição' error={errors.reorderSuggestion}><Input type='number' min={0} value={values.reorderSuggestion} onChange={(e) => onChange('reorderSuggestion', Number(e.target.value))} /></Field><Field label='Localização'><Input value={values.storageLocation} onChange={(e) => onChange('storageLocation', e.target.value)} placeholder='Ex: Rua A / Prateleira 3' /></Field><div className='xl:col-span-2'><Field label='Observações'><TextArea rows={4} value={values.notes} onChange={(e) => onChange('notes', e.target.value)} placeholder='Informações operacionais, lote, prioridade, observações de compra...' /></Field></div></div></Card><div className='grid gap-6 xl:grid-cols-2'><Card><h3 className='text-lg font-semibold text-slate-900 dark:text-slate-100'>Cadastro rápido de categoria</h3><p className='mt-1 text-sm text-slate-500 dark:text-slate-400'>Crie uma nova categoria sem sair do fluxo.</p><div className='mt-4 grid gap-3 md:grid-cols-[1fr_auto]'><Input value={newCategory} onChange={(e) => setNewCategory(e.target.value)} placeholder='Nova categoria' /><Button type='button' variant='secondary' leftIcon={<Plus size={16} />} onClick={onCreateCategory}>Criar categoria</Button></div></Card><Card><h3 className='text-lg font-semibold text-slate-900 dark:text-slate-100'>Cadastro rápido de fornecedor</h3><p className='mt-1 text-sm text-slate-500 dark:text-slate-400'>Amplie sua base de sourcing e vincule o produto.</p><div className='mt-4 grid gap-3 md:grid-cols-[1fr_auto]'><Input value={newSupplier} onChange={(e) => setNewSupplier(e.target.value)} placeholder='Novo fornecedor' /><Button type='button' variant='secondary' leftIcon={<Plus size={16} />} onClick={onCreateSupplier}>Criar fornecedor</Button></div></Card></div><div className='flex justify-end'><Button type='submit' disabled={saving}>{saving ? 'Salvando...' : submitLabel}</Button></div></form>
}
