import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  onSnapshot,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from 'firebase/firestore'
import { db } from '../lib/firebase'
import type { ReferenceItem } from '../types/reference'
import { normalizeText } from '../utils/validation'

export type SupplierPayload = {
  userId: string
  name: string
  contactName?: string
  email?: string
  phone?: string
  isActive?: boolean
}

function normalizeSupplierPayload(data: SupplierPayload) {
  return {
    userId: data.userId,
    name: data.name.trim(),
    nameNormalized: normalizeText(data.name),
    contactName: data.contactName?.trim() || '',
    email: data.email?.trim() || '',
    phone: data.phone?.trim() || '',
    isActive: data.isActive ?? true,
  }
}

export async function ensureUniqueSupplier(
  userId: string,
  name: string,
  excludeId?: string,
) {
  const snap = await getDocs(
    query(
      collection(db, 'users', userId, 'suppliers'),
      where('nameNormalized', '==', normalizeText(name)),
    ),
  )

  return !snap.docs.some((item) => item.id !== excludeId)
}

export async function createSupplier(data: SupplierPayload) {
  if (!(await ensureUniqueSupplier(data.userId, data.name))) {
    throw new Error('Esse fornecedor já existe.')
  }

  const normalized = normalizeSupplierPayload(data)

  await addDoc(collection(db, 'users', data.userId, 'suppliers'), {
    ...normalized,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  })
}

export async function updateSupplier(
  data: SupplierPayload & { supplierId: string },
) {
  if (!(await ensureUniqueSupplier(data.userId, data.name, data.supplierId))) {
    throw new Error('Já existe outro fornecedor com esse nome.')
  }

  const normalized = normalizeSupplierPayload(data)

  await updateDoc(doc(db, 'users', data.userId, 'suppliers', data.supplierId), {
    ...normalized,
    updatedAt: serverTimestamp(),
  })
}

export async function deleteSupplier(userId: string, supplierId: string) {
  await deleteDoc(doc(db, 'users', userId, 'suppliers', supplierId))
}

export function subscribeToUserSuppliers(
  userId: string,
  callback: (suppliers: ReferenceItem[]) => void,
) {
  return onSnapshot(query(collection(db, 'users', userId, 'suppliers')), (snapshot) => {
    const suppliers = snapshot.docs
      .map((item) => {
        const data = item.data() as Omit<ReferenceItem, 'id'>

        return {
          id: item.id,
          name: data.name || '',
          nameNormalized: data.nameNormalized,
          contactName: data.contactName || '',
          email: data.email || '',
          phone: data.phone || '',
          isActive: data.isActive ?? true,
          createdAt: data.createdAt,
          updatedAt: data.updatedAt,
        }
      })
      .sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'))

    callback(suppliers)
  })
}