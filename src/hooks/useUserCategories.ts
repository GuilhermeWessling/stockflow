import { useEffect, useState } from 'react'
import { subscribeToUserCategories } from '../services/categories'
import type { ReferenceItem } from '../types/reference'

export function useUserCategories(userId?: string) {
  const [categories, setCategories] = useState<ReferenceItem[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!userId) {
      setCategories([])
      setLoading(false)
      return
    }

    setLoading(true)

    const unsubscribe = subscribeToUserCategories(userId, (data) => {
      setCategories(data)
      setLoading(false)
    })

    return () => unsubscribe()
  }, [userId])

  return { categories, loading }
}