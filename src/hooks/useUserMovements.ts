import { useEffect, useState } from 'react'
import { subscribeToUserMovements } from '../services/movements'
import type { StockMovement } from '../types/movement'

export function useUserMovements(userId?: string) {
  const [movements, setMovements] = useState<StockMovement[]>([])
  const [loading, setLoading] = useState(true)
  useEffect(() => {
    if (!userId) { setMovements([]); setLoading(false); return }
    setLoading(true)
    const unsubscribe = subscribeToUserMovements(userId, (data) => { setMovements(data); setLoading(false) })
    return () => unsubscribe()
  }, [userId])
  return { movements, loading }
}
