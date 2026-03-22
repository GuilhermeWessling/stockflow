import { useEffect, useState } from 'react'
import { subscribeToUserProducts } from '../services/products'
import type { Product } from '../types/product'

export function useUserProducts(userId?: string) {
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  useEffect(() => {
    if (!userId) { setProducts([]); setLoading(false); return }
    setLoading(true)
    const unsubscribe = subscribeToUserProducts(userId, (data) => { setProducts(data); setLoading(false) })
    return () => unsubscribe()
  }, [userId])
  return { products, loading }
}
