import { addDoc, collection, deleteDoc, doc, getDoc, getDocs, onSnapshot, query, serverTimestamp, updateDoc, where } from 'firebase/firestore'
import { db } from '../lib/firebase'
import type { Product, ProductFormValues } from '../types/product'
import { getProductStatus } from '../utils/inventory'
import { normalizeSku } from '../utils/validation'

export type ProductMutationInput = ProductFormValues & { userId: string; productId?: string }

function serialize(values: ProductMutationInput) {
  const stock = Number(values.stock)
  const minStock = Number(values.minStock)
  return {
    userId: values.userId,
    name: values.name.trim(),
    sku: normalizeSku(values.sku),
    skuNormalized: normalizeSku(values.sku),
    category: values.category.trim(),
    supplier: values.supplier.trim(),
    stock,
    minStock,
    costPrice: Number(values.costPrice),
    salePrice: Number(values.salePrice),
    reorderSuggestion: Number(values.reorderSuggestion),
    storageLocation: values.storageLocation.trim(),
    notes: values.notes.trim(),
    status: getProductStatus(stock, minStock),
  }
}

async function ensureUniqueSku(userId: string, sku: string, excludeId?: string) {
  const snap = await getDocs(query(collection(db, 'users', userId, 'products'), where('skuNormalized', '==', normalizeSku(sku))))
  return !snap.docs.some((item) => item.id !== excludeId)
}

export async function createProduct(data: ProductMutationInput) {
  if (!(await ensureUniqueSku(data.userId, data.sku))) throw new Error('Já existe um produto com esse SKU.')
  await addDoc(collection(db, 'users', data.userId, 'products'), { ...serialize(data), createdAt: serverTimestamp(), updatedAt: serverTimestamp() })
}

export async function updateProduct(data: ProductMutationInput) {
  if (!data.productId) throw new Error('Produto inválido.')
  if (!(await ensureUniqueSku(data.userId, data.sku, data.productId))) throw new Error('Já existe outro produto com esse SKU.')
  await updateDoc(doc(db, 'users', data.userId, 'products', data.productId), { ...serialize(data), updatedAt: serverTimestamp() })
}

export async function getProductById(userId: string, productId: string): Promise<Product | null> {
  const snap = await getDoc(doc(db, 'users', userId, 'products', productId))
  return snap.exists() ? ({ id: snap.id, ...(snap.data() as Omit<Product, 'id'>) }) : null
}

export async function deleteProduct(userId: string, productId: string) { await deleteDoc(doc(db, 'users', userId, 'products', productId)) }

export function subscribeToUserProducts(userId: string, callback: (products: Product[]) => void) {
  return onSnapshot(query(collection(db, 'users', userId, 'products')), (snapshot) => callback(snapshot.docs.map((item) => ({ id: item.id, ...(item.data() as Omit<Product, 'id'>) })).sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'))))
}
