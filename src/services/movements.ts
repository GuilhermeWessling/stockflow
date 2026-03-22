import {
  addDoc,
  collection,
  doc,
  getDoc,
  onSnapshot,
  query,
  serverTimestamp,
  updateDoc,
} from 'firebase/firestore'
import { db } from '../lib/firebase'
import type { StockMovement } from '../types/movement'
import { getProductStatus } from '../utils/inventory'

type CreateMovementInput = Omit<StockMovement, 'id' | 'productName' | 'createdAt'>

export async function createMovement(data: CreateMovementInput) {
  const productRef = doc(db, 'users', data.userId, 'products', data.productId)
  const productSnap = await getDoc(productRef)

  if (!productSnap.exists()) {
    throw new Error('Produto não encontrado.')
  }

  const productData = productSnap.data() as {
    name?: string
    stock?: number
    minStock?: number
  }

  const currentStock = Number(productData.stock || 0)
  const qty = Number(data.quantity || 0)

  if (qty <= 0) {
    throw new Error('A quantidade deve ser maior que zero.')
  }

  const nextStock =
    data.type === 'entry'
      ? currentStock + qty
      : data.type === 'exit'
        ? currentStock - qty
        : Number(data.resultingStock ?? currentStock)

  if (nextStock < 0) {
    throw new Error('Estoque insuficiente para a operação.')
  }

  await updateDoc(productRef, {
    stock: nextStock,
    status: getProductStatus(nextStock, Number(productData.minStock || 0)),
    updatedAt: serverTimestamp(),
  })

  await addDoc(collection(db, 'users', data.userId, 'movements'), {
    ...data,
    productName: productData.name || 'Produto',
    previousStock: currentStock,
    resultingStock: nextStock,
    createdAt: serverTimestamp(),
  })
}

export function subscribeToUserMovements(
  userId: string,
  callback: (movements: StockMovement[]) => void,
) {
  return onSnapshot(query(collection(db, 'users', userId, 'movements')), (snapshot) => {
    const items = snapshot.docs
      .map((item) => ({
        id: item.id,
        ...(item.data() as Omit<StockMovement, 'id'>),
      }))
      .sort((a, b) => {
        const aSeconds =
          a.createdAt && typeof a.createdAt !== 'string' ? a.createdAt.seconds || 0 : 0
        const bSeconds =
          b.createdAt && typeof b.createdAt !== 'string' ? b.createdAt.seconds || 0 : 0

        return bSeconds - aSeconds
      })

    callback(items)
  })
}