import { signOut } from 'firebase/auth'
import {
  Bell,
  Check,
  ChevronDown,
  Globe,
  LogOut,
  Moon,
  Search,
  Settings,
  TriangleAlert,
  XCircle,
} from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { auth } from '../../lib/firebase'
import { useAuthUser } from '../../hooks/useAuthUser'
import { useUserProducts } from '../../hooks/useUserProducts'
import { useUserSettings } from '../../hooks/useUserSettings'
import {
  buildStockAlertKey,
  markStockAlertsAsSeen,
  replaceSeenStockAlerts,
  saveUserSettings,
  type LanguagePreference,
  type ThemePreference,
} from '../../services/settings'
import type { Product } from '../../types/product'
import { useToast } from '../providers/ToastProvider'
import { useI18n } from '../providers/I18nProvider'

function getAlertLabel(product: Product, locale: LanguagePreference) {
  if (product.status === 'out_of_stock') {
    if (locale === 'en') return 'Out of stock'
    if (locale === 'fr') return 'Rupture'
    if (locale === 'es') return 'Sin stock'
    return 'Sem estoque'
  }

  if (
    product.status === 'low_stock' &&
    Number(product.stock || 0) <= Math.max(1, Math.floor(Number(product.minStock || 0) / 2))
  ) {
    if (locale === 'en') return 'Critical'
    if (locale === 'fr') return 'Critique'
    if (locale === 'es') return 'Crítico'
    return 'Crítico'
  }

  if (locale === 'en') return 'Low stock'
  if (locale === 'fr') return 'Stock faible'
  if (locale === 'es') return 'Stock bajo'
  return 'Estoque baixo'
}

function getUserInitials(name: string, email: string) {
  const parts = name.trim().split(' ').filter(Boolean)

  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase()
  }

  if (parts.length === 1 && parts[0]) {
    return parts[0][0].toUpperCase()
  }

  return email.charAt(0).toUpperCase()
}

const languageOptions: LanguagePreference[] = ['pt', 'en', 'fr', 'es']

export default function Header() {
  const navigate = useNavigate()
  const profileRef = useRef<HTMLDivElement | null>(null)
  const notificationsRef = useRef<HTMLDivElement | null>(null)

  const { user } = useAuthUser()
  const { products } = useUserProducts(user?.uid)
  const { settings } = useUserSettings(user?.uid)
  const { showToast } = useToast()
  const { t, locale } = useI18n()

  const [query, setQuery] = useState('')
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false)
  const [isProfileOpen, setIsProfileOpen] = useState(false)
  const [isLanguageOpen, setIsLanguageOpen] = useState(false)
  const [isSavingPreference, setIsSavingPreference] = useState(false)
  const [isUpdatingNotifications, setIsUpdatingNotifications] = useState(false)

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      const target = event.target as Node

      if (profileRef.current && !profileRef.current.contains(target)) {
        setIsProfileOpen(false)
        setIsLanguageOpen(false)
      }

      if (notificationsRef.current && !notificationsRef.current.contains(target)) {
        setIsNotificationsOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const filteredProducts = useMemo(() => {
    if (!query.trim()) return []

    const normalizedQuery = query.trim().toLowerCase()

    return products
      .filter((product) => {
        const category = String(product.category || '').toLowerCase()

        return (
          product.name.toLowerCase().includes(normalizedQuery) ||
          product.sku.toLowerCase().includes(normalizedQuery) ||
          category.includes(normalizedQuery)
        )
      })
      .slice(0, 8)
  }, [products, query])

  const alertProducts = useMemo(
    () =>
      [...products]
        .filter((product) => product.status === 'low_stock' || product.status === 'out_of_stock')
        .sort((a, b) => Number(a.stock || 0) - Number(b.stock || 0))
        .slice(0, 8),
    [products],
  )

  const currentAlertKeys = useMemo(
    () =>
      alertProducts.map((product) =>
        buildStockAlertKey({
          productId: product.id,
          status: product.status,
          stock: Number(product.stock || 0),
          minStock: Number(product.minStock || 0),
        }),
      ),
    [alertProducts],
  )

  const unseenAlertKeys = useMemo(() => {
    const seenSet = new Set(settings.seenStockAlertKeys || [])
    return currentAlertKeys.filter((key) => !seenSet.has(key))
  }, [currentAlertKeys, settings.seenStockAlertKeys])

  const unseenAlertProducts = useMemo(() => {
    const unseenSet = new Set(unseenAlertKeys)

    return alertProducts.filter((product) =>
      unseenSet.has(
        buildStockAlertKey({
          productId: product.id,
          status: product.status,
          stock: Number(product.stock || 0),
          minStock: Number(product.minStock || 0),
        }),
      ),
    )
  }, [alertProducts, unseenAlertKeys])

  const userEmail = settings.userEmail || user?.email || 'admin@stockflow.com'
  const userName =
    `${settings.firstName || ''} ${settings.lastName || ''}`.trim() ||
    userEmail.split('@')[0]

  const userInitials = getUserInitials(userName, userEmail)
  const isDarkMode = settings.themePreference === 'dark'

  async function handleLogout() {
    await signOut(auth)
  }

  async function updateThemePreference(nextTheme: ThemePreference) {
    if (!user || isSavingPreference) return

    try {
      setIsSavingPreference(true)
      await saveUserSettings(user.uid, {
        ...settings,
        themePreference: nextTheme,
      })

      showToast({
        kind: 'success',
        title: t('profile.themeSaved'),
      })
    } catch {
      showToast({
        kind: 'error',
        title: t('profile.themeUpdateError'),
      })
    } finally {
      setIsSavingPreference(false)
    }
  }

  async function updateLanguagePreference(nextLanguage: LanguagePreference) {
    if (!user || isSavingPreference) return

    try {
      setIsSavingPreference(true)
      await saveUserSettings(user.uid, {
        ...settings,
        languagePreference: nextLanguage,
      })

      showToast({
        kind: 'success',
        title: t('profile.languageSaved'),
      })
    } catch {
      showToast({
        kind: 'error',
        title: t('profile.languageUpdateError'),
      })
    } finally {
      setIsSavingPreference(false)
    }
  }

  async function handleMarkAllAlertsAsRead() {
    if (!user || isUpdatingNotifications || currentAlertKeys.length === 0) return

    try {
      setIsUpdatingNotifications(true)
      await markStockAlertsAsSeen(user.uid, currentAlertKeys, settings)
      showToast({
        kind: 'success',
        title: t('profile.notificationsMarkedAsRead'),
      })
    } catch {
      showToast({
        kind: 'error',
        title: t('profile.notificationsReadError'),
      })
    } finally {
      setIsUpdatingNotifications(false)
    }
  }

  async function handleOpenAlertsPage() {
    if (user && currentAlertKeys.length > 0) {
      try {
        await markStockAlertsAsSeen(user.uid, currentAlertKeys, settings)
      } catch {
        showToast({
          kind: 'error',
          title: t('profile.notificationsReadError'),
        })
      }
    }

    navigate('/alerts')
    setIsNotificationsOpen(false)
  }

  async function openAlertAction(product: Product) {
    if (user) {
      const alertKey = buildStockAlertKey({
        productId: product.id,
        status: product.status,
        stock: Number(product.stock || 0),
        minStock: Number(product.minStock || 0),
      })

      try {
        await markStockAlertsAsSeen(user.uid, [alertKey], settings)
      } catch {
        showToast({
          kind: 'error',
          title: t('profile.notificationsReadError'),
        })
      }
    }

    navigate(`/movements/new?type=entry&reason=purchase&productId=${product.id}`)
    setIsNotificationsOpen(false)
  }

  async function handleClearInvalidSeenKeys() {
    if (!user || isUpdatingNotifications) return

    const validSet = new Set(currentAlertKeys)
    const sanitized = (settings.seenStockAlertKeys || []).filter((key) => validSet.has(key))

    if (sanitized.length === (settings.seenStockAlertKeys || []).length) return

    try {
      setIsUpdatingNotifications(true)
      await replaceSeenStockAlerts(user.uid, sanitized)
    } finally {
      setIsUpdatingNotifications(false)
    }
  }

  useEffect(() => {
    void handleClearInvalidSeenKeys()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.uid, currentAlertKeys.join('|')])

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur-xl dark:border-slate-800 dark:bg-slate-950/90">
      <div className="flex h-16 items-center justify-between gap-4 px-6 lg:px-8">
        <div className="relative w-full max-w-xl">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t('app.searchPlaceholder')}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:bg-white dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
          />

          {query.trim() ? (
            <div className="absolute left-0 right-0 top-[calc(100%+8px)] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl dark:border-slate-700 dark:bg-slate-900">
              {filteredProducts.length === 0 ? (
                <div className="p-4 text-sm text-slate-500 dark:text-slate-400">
                  {t('app.noResultsFound')}
                </div>
              ) : (
                <div className="max-h-96 overflow-y-auto">
                  {filteredProducts.map((product) => (
                    <button
                      key={product.id}
                      onClick={() => navigate(`/products/${product.id}/edit`)}
                      className="flex w-full items-start gap-3 border-b border-slate-100 px-4 py-3 text-left transition hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-800"
                    >
                      <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-sm font-semibold text-blue-700 dark:bg-blue-950/40 dark:text-blue-300">
                        {product.name.slice(0, 1).toUpperCase()}
                      </div>

                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-slate-900 dark:text-slate-100">
                          {product.name}
                        </p>
                        <p className="mt-1 truncate text-xs text-slate-500 dark:text-slate-400">
                          SKU: {product.sku} • {product.category}
                        </p>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          ) : null}
        </div>

        <div className="flex items-center gap-3">
          <div className="relative" ref={notificationsRef}>
            <button
              onClick={() => {
                setIsNotificationsOpen((prev) => !prev)
                setIsProfileOpen(false)
                setIsLanguageOpen(false)
              }}
              className="relative rounded-xl p-2.5 text-slate-600 transition hover:bg-slate-50 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-slate-100"
            >
              <Bell className="h-5 w-5" />
              {unseenAlertProducts.length > 0 ? (
                <span className="absolute -right-0.5 -top-0.5 flex min-h-[18px] min-w-[18px] items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white">
                  {unseenAlertProducts.length > 9 ? '9+' : unseenAlertProducts.length}
                </span>
              ) : null}
            </button>

            {isNotificationsOpen ? (
              <div className="absolute right-0 top-[calc(100%+10px)] z-30 w-[360px] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl dark:border-slate-700 dark:bg-slate-900">
                <div className="border-b border-slate-200 px-4 py-4 dark:border-slate-800">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                        {t('app.stockAlerts')}
                      </p>
                      <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                        {t('app.itemsRequiringImmediateAction')}
                      </p>
                    </div>

                    <div className="flex items-center gap-3">
                      {currentAlertKeys.length > 0 ? (
                        <button
                          type="button"
                          onClick={() => void handleMarkAllAlertsAsRead()}
                          className="text-xs font-semibold text-slate-500 transition hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200"
                        >
                          {t('app.markAllAsRead')}
                        </button>
                      ) : null}

                      <button
                        type="button"
                        onClick={() => void handleOpenAlertsPage()}
                        className="text-xs font-semibold text-blue-600 transition hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300"
                      >
                        {t('app.viewAlerts')}
                      </button>
                    </div>
                  </div>

                  <div className="mt-4 grid grid-cols-3 gap-3">
                    <div className="rounded-xl border border-rose-200 bg-rose-50/70 px-3 py-2 dark:border-rose-900/30 dark:bg-rose-950/10">
                      <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-rose-600 dark:text-rose-400">
                        {t('app.critical')}
                      </p>
                      <p className="mt-1 text-xl font-bold text-slate-900 dark:text-slate-100">
                        {products.filter((product) => product.status === 'out_of_stock').length}
                      </p>
                    </div>

                    <div className="rounded-xl border border-amber-200 bg-amber-50/70 px-3 py-2 dark:border-amber-900/30 dark:bg-amber-950/10">
                      <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-amber-600 dark:text-amber-400">
                        {t('app.low')}
                      </p>
                      <p className="mt-1 text-xl font-bold text-slate-900 dark:text-slate-100">
                        {products.filter((product) => product.status === 'low_stock').length}
                      </p>
                    </div>

                    <div className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 dark:border-slate-700 dark:bg-slate-800/60">
                      <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-500 dark:text-slate-400">
                        {t('app.total')}
                      </p>
                      <p className="mt-1 text-xl font-bold text-slate-900 dark:text-slate-100">
                        {currentAlertKeys.length}
                      </p>
                    </div>
                  </div>
                </div>

                {alertProducts.length === 0 ? (
                  <div className="p-4 text-sm text-slate-500 dark:text-slate-400">
                    {t('app.noAlertsAtTheMoment')}
                  </div>
                ) : (
                  <div className="max-h-[420px] overflow-y-auto">
                    {alertProducts.map((product) => {
                      const isOut = product.status === 'out_of_stock'
                      const alertKey = buildStockAlertKey({
                        productId: product.id,
                        status: product.status,
                        stock: Number(product.stock || 0),
                        minStock: Number(product.minStock || 0),
                      })
                      const isUnseen = unseenAlertKeys.includes(alertKey)

                      return (
                        <div
                          key={product.id}
                          className="border-b border-slate-100 px-4 py-4 dark:border-slate-800"
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div className="min-w-0">
                              <div className="flex items-center gap-2">
                                <span
                                  className={
                                    isOut
                                      ? 'text-rose-600 dark:text-rose-400'
                                      : 'text-amber-600 dark:text-amber-400'
                                  }
                                >
                                  {isOut ? <XCircle size={16} /> : <TriangleAlert size={16} />}
                                </span>
                                <p className="truncate text-sm font-semibold text-slate-900 dark:text-slate-100">
                                  {product.name}
                                </p>
                                {isUnseen ? (
                                  <span className="h-2 w-2 rounded-full bg-blue-500" />
                                ) : null}
                              </div>

                              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                                SKU: {product.sku}
                              </p>

                              <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                                {t('app.stockLabel')}: {product.stock} • {t('app.minimumLabel')}:{' '}
                                {product.minStock}
                              </p>
                            </div>

                            <span
                              className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                                isOut
                                  ? 'bg-rose-50 text-rose-700 dark:bg-rose-950/30 dark:text-rose-300'
                                  : 'bg-amber-50 text-amber-700 dark:bg-amber-950/30 dark:text-amber-300'
                              }`}
                            >
                              {getAlertLabel(product, locale)}
                            </span>
                          </div>

                          <div className="mt-3 flex items-center justify-end">
                            <button
                              type="button"
                              onClick={() => void openAlertAction(product)}
                              className="text-xs font-semibold text-blue-600 transition hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300"
                            >
                              {t('app.entryAction')}
                            </button>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                )}
              </div>
            ) : null}
          </div>

          <div className="relative" ref={profileRef}>
            <button
              onClick={() => {
                setIsProfileOpen((prev) => !prev)
                setIsNotificationsOpen(false)
              }}
              className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-3 py-2 shadow-sm transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:hover:bg-slate-800"
            >
              <div className="hidden min-w-0 text-left xl:block">
                <p className="max-w-[170px] truncate text-sm font-semibold text-slate-900 dark:text-slate-100">
                  {userName}
                </p>
              </div>

              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-600 text-sm font-semibold text-white">
                {userInitials}
              </div>
            </button>

            {isProfileOpen ? (
              <div className="absolute right-0 top-[calc(100%+10px)] z-40 w-[320px] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-700 dark:bg-slate-950">
                <div className="border-b border-slate-200 px-4 py-4 dark:border-slate-800">
                  <div className="flex items-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-blue-600 text-base font-semibold text-white">
                      {userInitials}
                    </div>

                    <div className="min-w-0">
                      <p className="truncate text-base font-semibold text-slate-900 dark:text-slate-100">
                        {userName}
                      </p>
                      <p className="truncate text-sm text-slate-500 dark:text-slate-400">
                        {settings.userRole || t('role.admin')}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="p-2">
                  <button
                    type="button"
                    onClick={() => {
                      navigate('/settings')
                      setIsProfileOpen(false)
                      setIsLanguageOpen(false)
                    }}
                    className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-slate-700 transition hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
                  >
                    <Settings className="h-4 w-4" />
                    <span className="text-sm font-medium">{t('profile.settings')}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setIsLanguageOpen((prev) => !prev)}
                    className="flex w-full items-center justify-between rounded-xl px-3 py-3 text-left text-slate-700 transition hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
                  >
                    <div className="flex items-center gap-3">
                      <Globe className="h-4 w-4" />
                      <span className="text-sm font-medium">{t('profile.language')}</span>
                    </div>

                    <ChevronDown
                      className={`h-4 w-4 transition-transform ${isLanguageOpen ? 'rotate-180' : ''}`}
                    />
                  </button>

                  {isLanguageOpen ? (
                    <div className="mb-2 mt-1 space-y-1 rounded-xl bg-slate-50 p-2 dark:bg-slate-900">
                      {languageOptions.map((language) => (
                        <button
                          key={language}
                          type="button"
                          onClick={() => void updateLanguagePreference(language)}
                          className="flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-slate-700 transition hover:bg-white dark:text-slate-200 dark:hover:bg-slate-800"
                        >
                          <span className="text-sm font-medium">
                            {t(`language.${language}` as const)}
                          </span>

                          {locale === language ? (
                            <Check className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                          ) : null}
                        </button>
                      ))}
                    </div>
                  ) : null}

                  <div className="flex items-center justify-between rounded-xl px-3 py-3 text-slate-700 dark:text-slate-200">
                    <div className="flex items-center gap-3">
                      <Moon className="h-4 w-4" />
                      <span className="text-sm font-medium">{t('profile.darkMode')}</span>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        void updateThemePreference(isDarkMode ? 'light' : 'dark')
                      }
                      className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full border transition-all duration-200 ${
                        isDarkMode
                          ? 'border-blue-500 bg-blue-600'
                          : 'border-slate-300 bg-slate-200 dark:border-slate-600 dark:bg-slate-700'
                      }`}
                      aria-pressed={isDarkMode}
                    >
                      <span
                        className={`absolute left-1 flex h-5 w-5 items-center justify-center rounded-full bg-white shadow-md transition-transform duration-200 ${
                          isDarkMode ? 'translate-x-5' : 'translate-x-0'
                        }`}
                      />
                    </button>
                  </div>

                  <div className="my-2 border-t border-slate-200 dark:border-slate-800" />

                  <button
                    type="button"
                    onClick={() => void handleLogout()}
                    className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-slate-700 transition hover:bg-rose-50 hover:text-rose-700 dark:text-slate-200 dark:hover:bg-rose-950/30 dark:hover:text-rose-300"
                  >
                    <LogOut className="h-4 w-4" />
                    <span className="text-sm font-medium">{t('profile.logout')}</span>
                  </button>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </header>
  )
}