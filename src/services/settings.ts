import {
  doc,
  getDoc,
  onSnapshot,
  serverTimestamp,
  setDoc,
  type Unsubscribe,
} from 'firebase/firestore'
import { db } from '../lib/firebase'

export type ThemePreference = 'light' | 'dark' | 'system'
export type CurrencyCode = 'BRL' | 'USD' | 'EUR'
export type UnitType = 'unidade' | 'caixa' | 'pacote' | 'kg' | 'litro'
export type LanguagePreference = 'pt' | 'en' | 'fr' | 'es'

export type UserSettings = {
  companyName: string
  companyEmail: string
  firstName: string
  lastName: string
  userEmail: string
  userRole: string
  defaultCurrency: CurrencyCode
  defaultUnit: UnitType
  defaultMinStock: number
  lowStockThreshold: number
  themePreference: ThemePreference
  languagePreference: LanguagePreference
  seenStockAlertKeys: string[]
  notificationsUpdatedAt?: string
}

export const defaultSettings: UserSettings = {
  companyName: 'StockFlow',
  companyEmail: '',
  firstName: 'Usuário',
  lastName: 'Admin',
  userEmail: '',
  userRole: 'Administrador',
  defaultCurrency: 'BRL',
  defaultUnit: 'unidade',
  defaultMinStock: 5,
  lowStockThreshold: 20,
  themePreference: 'system',
  languagePreference: 'pt',
  seenStockAlertKeys: [],
  notificationsUpdatedAt: '',
}

function normalizeSettings(data: Partial<UserSettings> | undefined): UserSettings {
  return {
    companyName: String(data?.companyName || defaultSettings.companyName),
    companyEmail: String(data?.companyEmail || defaultSettings.companyEmail),
    firstName: String(data?.firstName || defaultSettings.firstName),
    lastName: String(data?.lastName || defaultSettings.lastName),
    userEmail: String(data?.userEmail || defaultSettings.userEmail),
    userRole: String(data?.userRole || defaultSettings.userRole),
    defaultCurrency: ['BRL', 'USD', 'EUR'].includes(String(data?.defaultCurrency))
      ? (data?.defaultCurrency as CurrencyCode)
      : defaultSettings.defaultCurrency,
    defaultUnit: ['unidade', 'caixa', 'pacote', 'kg', 'litro'].includes(String(data?.defaultUnit))
      ? (data?.defaultUnit as UnitType)
      : defaultSettings.defaultUnit,
    defaultMinStock: Number(data?.defaultMinStock ?? defaultSettings.defaultMinStock),
    lowStockThreshold: Number(data?.lowStockThreshold ?? defaultSettings.lowStockThreshold),
    themePreference: ['light', 'dark', 'system'].includes(String(data?.themePreference))
      ? (data?.themePreference as ThemePreference)
      : defaultSettings.themePreference,
    languagePreference: ['pt', 'en', 'fr', 'es'].includes(String(data?.languagePreference))
      ? (data?.languagePreference as LanguagePreference)
      : defaultSettings.languagePreference,
    seenStockAlertKeys: Array.isArray(data?.seenStockAlertKeys)
      ? data!.seenStockAlertKeys
          .map((item) => String(item || '').trim())
          .filter(Boolean)
      : defaultSettings.seenStockAlertKeys,
    notificationsUpdatedAt: String(
      data?.notificationsUpdatedAt || defaultSettings.notificationsUpdatedAt,
    ),
  }
}

export function buildStockAlertKey(input: {
  productId: string
  status: string
  stock: number
  minStock: number
}) {
  return [
    input.productId,
    input.status,
    Number(input.stock || 0),
    Number(input.minStock || 0),
  ].join(':')
}

export async function getUserSettings(userId: string) {
  const ref = doc(db, 'users', userId, 'preferences', 'settings')
  const snap = await getDoc(ref)

  return snap.exists()
    ? normalizeSettings(snap.data() as Partial<UserSettings>)
    : defaultSettings
}

export function subscribeToUserSettings(
  userId: string,
  callback: (settings: UserSettings) => void,
): Unsubscribe {
  const ref = doc(db, 'users', userId, 'preferences', 'settings')

  return onSnapshot(ref, (snapshot) => {
    callback(
      snapshot.exists()
        ? normalizeSettings(snapshot.data() as Partial<UserSettings>)
        : defaultSettings,
    )
  })
}

export async function saveUserSettings(userId: string, settings: UserSettings) {
  await setDoc(
    doc(db, 'users', userId, 'preferences', 'settings'),
    {
      ...settings,
      updatedAt: serverTimestamp(),
    },
    { merge: true },
  )
}

export async function markStockAlertsAsSeen(
  userId: string,
  seenKeys: string[],
  currentSettings: UserSettings,
) {
  const mergedKeys = Array.from(
    new Set([...(currentSettings.seenStockAlertKeys || []), ...seenKeys.filter(Boolean)]),
  )

  await setDoc(
    doc(db, 'users', userId, 'preferences', 'settings'),
    {
      seenStockAlertKeys: mergedKeys,
      notificationsUpdatedAt: new Date().toISOString(),
      updatedAt: serverTimestamp(),
    },
    { merge: true },
  )
}

export async function replaceSeenStockAlerts(
  userId: string,
  seenKeys: string[],
) {
  await setDoc(
    doc(db, 'users', userId, 'preferences', 'settings'),
    {
      seenStockAlertKeys: Array.from(new Set(seenKeys.filter(Boolean))),
      notificationsUpdatedAt: new Date().toISOString(),
      updatedAt: serverTimestamp(),
    },
    { merge: true },
  )
}