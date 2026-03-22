export type MovementType = 'entry' | 'exit' | 'adjustment'

export type MovementReason =
  | 'purchase'
  | 'sale'
  | 'return'
  | 'loss'
  | 'inventory_adjustment'
  | 'transfer'
  | 'manual'

export type StockMovement = {
  id: string
  userId: string
  productId: string
  productName: string
  type: MovementType
  reason: MovementReason
  quantity: number
  previousStock?: number
  resultingStock?: number
  unitCost?: number
  notes?: string
  responsible?: string
  createdAt?: string | { seconds?: number }
}