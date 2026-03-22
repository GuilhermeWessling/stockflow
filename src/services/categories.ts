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

export type CategoryPayload = {
  userId: string
  name: string
  description?: string
}

function normalizeCategoryPayload(data: CategoryPayload) {
  return {
    userId: data.userId,
    name: data.name.trim(),
    nameNormalized: normalizeText(data.name),
    description: data.description?.trim() || '',
  }
}

export async function ensureUniqueCategory(
  userId: string,
  name: string,
  excludeId?: string,
) {
  const snap = await getDocs(
    query(
      collection(db, 'users', userId, 'categories'),
      where('nameNormalized', '==', normalizeText(name)),
    ),
  )

  return !snap.docs.some((item) => item.id !== excludeId)
}

export async function createCategory(data: CategoryPayload) {
  if (!(await ensureUniqueCategory(data.userId, data.name))) {
    throw new Error('Essa categoria já existe.')
  }

  const normalized = normalizeCategoryPayload(data)

  await addDoc(collection(db, 'users', data.userId, 'categories'), {
    ...normalized,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  })
}

export async function updateCategory(
  data: CategoryPayload & { categoryId: string },
) {
  if (!(await ensureUniqueCategory(data.userId, data.name, data.categoryId))) {
    throw new Error('Já existe outra categoria com esse nome.')
  }

  const normalized = normalizeCategoryPayload(data)

  await updateDoc(doc(db, 'users', data.userId, 'categories', data.categoryId), {
    ...normalized,
    updatedAt: serverTimestamp(),
  })
}

export async function deleteCategory(userId: string, categoryId: string) {
  await deleteDoc(doc(db, 'users', userId, 'categories', categoryId))
}

export function subscribeToUserCategories(
  userId: string,
  callback: (categories: ReferenceItem[]) => void,
) {
  return onSnapshot(query(collection(db, 'users', userId, 'categories')), (snapshot) => {
    const categories = snapshot.docs
      .map((item) => {
        const data = item.data() as Omit<ReferenceItem, 'id'>

        return {
          id: item.id,
          name: data.name || '',
          nameNormalized: data.nameNormalized,
          description: data.description || '',
          createdAt: data.createdAt,
          updatedAt: data.updatedAt,
        }
      })
      .sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'))

    callback(categories)
  })
}