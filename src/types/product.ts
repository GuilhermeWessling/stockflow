export type ProductStatus = 'in_stock' | 'low_stock' | 'out_of_stock'

export type Product = {
  id: string
  userId?: string
  name: string
  sku: string
  skuNormalized?: string
  category: string
  supplier: string
  stock: number
  minStock: number
  costPrice: number
  salePrice: number
  reorderSuggestion?: number
  storageLocation?: string
  notes?: string
  status: ProductStatus
  createdAt?: string | { seconds?: number }
  updatedAt?: string | { seconds?: number }
}

export type ProductFormValues = {
  name: string
  sku: string
  category: string
  supplier: string
  stock: number
  minStock: number
  costPrice: number
  salePrice: number
  reorderSuggestion: number
  storageLocation: string
  notes: string
}
