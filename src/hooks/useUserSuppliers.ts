import { useEffect, useState } from 'react'
import { subscribeToUserSuppliers } from '../services/suppliers'
import type { ReferenceItem } from '../types/reference'

export function useUserSuppliers(userId?: string) {
  const [suppliers, setSuppliers] = useState<ReferenceItem[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!userId) {
      setSuppliers([])
      setLoading(false)
      return
    }

    setLoading(true)

    const unsubscribe = subscribeToUserSuppliers(userId, (data) => {
      setSuppliers(data)
      setLoading(false)
    })

    return () => unsubscribe()
  }, [userId])

  return { suppliers, loading }
}