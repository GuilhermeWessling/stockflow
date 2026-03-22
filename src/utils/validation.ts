import type { ProductFormValues } from '../types/product'

export function normalizeText(value: string) {
  return value.trim().toLowerCase()
}

export function normalizeSku(value: string) {
  return value.trim().toUpperCase().replace(/\s+/g, '-')
}

export function validateProduct(values: ProductFormValues) {
  const errors: Partial<Record<keyof ProductFormValues, string>> = {}
  if (!values.name.trim()) errors.name = 'Informe o nome do produto.'
  if (!values.sku.trim()) errors.sku = 'Informe o SKU.'
  if (!values.category.trim()) errors.category = 'Selecione uma categoria.'
  if (!values.supplier.trim()) errors.supplier = 'Selecione um fornecedor.'
  if (values.stock < 0) errors.stock = 'O estoque não pode ser negativo.'
  if (values.minStock < 0) errors.minStock = 'O estoque mínimo não pode ser negativo.'
  if (values.costPrice < 0) errors.costPrice = 'O custo não pode ser negativo.'
  if (values.salePrice < 0) errors.salePrice = 'O preço de venda não pode ser negativo.'
  if (values.salePrice < values.costPrice) errors.salePrice = 'A venda não pode ser menor que o custo.'
  if (values.reorderSuggestion < 0) errors.reorderSuggestion = 'A sugestão não pode ser negativa.'
  return errors
}

export function validateRequiredName(name: string, label: string) {
  if (!name.trim()) return `Informe ${label}.`
  if (name.trim().length < 2) return `${label} deve ter pelo menos 2 caracteres.`
  return ''
}
