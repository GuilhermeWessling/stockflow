import type { StockMovement } from '../types/movement'
import type { Product } from '../types/product'

export function getProductStatus(stock: number, minStock: number): Product['status'] {
  if (stock <= 0) return 'out_of_stock'
  if (stock <= minStock) return 'low_stock'
  return 'in_stock'
}

export function enrichProduct(product: Product) {
  const stock = Number(product.stock || 0)
  const costPrice = Number(product.costPrice || 0)
  const salePrice = Number(product.salePrice || 0)
  const stockValue = stock * costPrice
  const potentialRevenue = stock * salePrice
  const potentialMargin = potentialRevenue - stockValue
  const marginPercent = salePrice > 0 ? (potentialMargin / potentialRevenue) * 100 : 0
  const coverage = product.minStock > 0 ? stock / product.minStock : stock > 0 ? Number.POSITIVE_INFINITY : 0
  const reorderSuggestion = Math.max(Number(product.reorderSuggestion || 0), Math.max(product.minStock - stock, 0))
  return { ...product, stockValue, potentialRevenue, potentialMargin, marginPercent, coverage, reorderSuggestion }
}

export function buildInventoryMetrics(products: Product[], movements: StockMovement[]) {
  const enriched = products.map(enrichProduct)
  const totalProducts = products.length
  const totalItemsInStock = enriched.reduce((acc, item) => acc + item.stock, 0)
  const lowStockCount = enriched.filter((item) => item.status === 'low_stock').length
  const outOfStockCount = enriched.filter((item) => item.status === 'out_of_stock').length
  const stockValue = enriched.reduce((acc, item) => acc + item.stockValue, 0)
  const potentialRevenue = enriched.reduce((acc, item) => acc + item.potentialRevenue, 0)
  const potentialMargin = enriched.reduce((acc, item) => acc + item.potentialMargin, 0)
  const criticalProducts = enriched
    .filter((item) => item.status !== 'in_stock')
    .sort((a, b) => a.stock - b.stock)
  const topRevenueProducts = [...enriched].sort((a, b) => b.potentialRevenue - a.potentialRevenue).slice(0, 5)
  const recentExits = movements.filter((item) => item.type === 'exit').reduce((acc, item) => acc + Number(item.quantity || 0), 0)
  return {
    enriched,
    totalProducts,
    totalItemsInStock,
    lowStockCount,
    outOfStockCount,
    stockValue,
    potentialRevenue,
    potentialMargin,
    averageTicket: totalProducts ? potentialRevenue / Math.max(totalItemsInStock, 1) : 0,
    criticalProducts,
    topRevenueProducts,
    recentExits,
  }
}
