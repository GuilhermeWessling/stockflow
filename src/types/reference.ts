export type ReferenceItem = {
  id: string
  name: string
  nameNormalized?: string
  description?: string
  contactName?: string
  email?: string
  phone?: string
  isActive?: boolean
  createdAt?: string | { seconds?: number }
  updatedAt?: string | { seconds?: number }
}