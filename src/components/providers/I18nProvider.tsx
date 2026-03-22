import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  type ReactNode,
} from 'react'
import { useAuthUser } from '../../hooks/useAuthUser'
import { useUserSettings } from '../../hooks/useUserSettings'
import type { LanguagePreference } from '../../services/settings'

type TranslationKey =
  | 'app.searchPlaceholder'
  | 'app.inventoryManagement'
  | 'app.activeOrganization'
  | 'app.noResultsFound'
  | 'app.stockAlerts'
  | 'app.itemsRequiringImmediateAction'
  | 'app.noAlertsAtTheMoment'
  | 'app.stockLabel'
  | 'app.minimumLabel'
  | 'app.viewAlerts'
  | 'app.markAllAsRead'
  | 'app.entryAction'
  | 'app.critical'
  | 'app.low'
  | 'app.total'
  | 'nav.dashboard'
  | 'nav.products'
  | 'nav.stock'
  | 'nav.movements'
  | 'nav.sales'
  | 'nav.alerts'
  | 'nav.suppliers'
  | 'nav.categories'
  | 'nav.settings'
  | 'profile.settings'
  | 'profile.language'
  | 'profile.darkMode'
  | 'profile.logout'
  | 'profile.themeSaved'
  | 'profile.languageSaved'
  | 'profile.themeUpdateError'
  | 'profile.languageUpdateError'
  | 'profile.notificationsMarkedAsRead'
  | 'profile.notificationsReadError'
  | 'language.pt'
  | 'language.en'
  | 'language.fr'
  | 'language.es'
  | 'role.admin'

type TranslationDictionary = Record<LanguagePreference, Record<TranslationKey, string>>

const translations: TranslationDictionary = {
  pt: {
    'app.searchPlaceholder': 'Buscar produtos, SKU, categorias...',
    'app.inventoryManagement': 'Gestão de Estoque',
    'app.activeOrganization': 'Organização ativa',
    'app.noResultsFound': 'Nenhum resultado encontrado.',
    'app.stockAlerts': 'Alertas de estoque',
    'app.itemsRequiringImmediateAction': 'Itens que demandam ação imediata',
    'app.noAlertsAtTheMoment': 'Nenhum alerta no momento.',
    'app.stockLabel': 'Estoque',
    'app.minimumLabel': 'Mínimo',
    'app.viewAlerts': 'Ver alertas',
    'app.markAllAsRead': 'Marcar tudo como lido',
    'app.entryAction': 'Registrar entrada',
    'app.critical': 'Sem estoque',
    'app.low': 'Estoque baixo',
    'app.total': 'Total',
    'nav.dashboard': 'Dashboard',
    'nav.products': 'Produtos',
    'nav.stock': 'Estoque',
    'nav.movements': 'Movimentações',
    'nav.sales': 'Vendas',
    'nav.alerts': 'Alertas',
    'nav.suppliers': 'Fornecedores',
    'nav.categories': 'Categorias',
    'nav.settings': 'Configurações',
    'profile.settings': 'Configurações',
    'profile.language': 'Idioma',
    'profile.darkMode': 'Modo escuro',
    'profile.logout': 'Deslogar',
    'profile.themeSaved': 'Tema atualizado com sucesso.',
    'profile.languageSaved': 'Idioma atualizado com sucesso.',
    'profile.themeUpdateError': 'Erro ao atualizar tema.',
    'profile.languageUpdateError': 'Erro ao atualizar idioma.',
    'profile.notificationsMarkedAsRead': 'Notificações marcadas como lidas.',
    'profile.notificationsReadError': 'Erro ao atualizar notificações.',
    'language.pt': 'Português',
    'language.en': 'English',
    'language.fr': 'Français',
    'language.es': 'Español',
    'role.admin': 'Administrador',
  },
  en: {
    'app.searchPlaceholder': 'Search products, SKU, categories...',
    'app.inventoryManagement': 'Inventory Management',
    'app.activeOrganization': 'Active organization',
    'app.noResultsFound': 'No results found.',
    'app.stockAlerts': 'Stock alerts',
    'app.itemsRequiringImmediateAction': 'Items requiring immediate action',
    'app.noAlertsAtTheMoment': 'No alerts at the moment.',
    'app.stockLabel': 'Stock',
    'app.minimumLabel': 'Minimum',
    'app.viewAlerts': 'View alerts',
    'app.markAllAsRead': 'Mark all as read',
    'app.entryAction': 'Register entry',
    'app.critical': 'Out of stock',
    'app.low': 'Low stock',
    'app.total': 'Total',
    'nav.dashboard': 'Dashboard',
    'nav.products': 'Products',
    'nav.stock': 'Stock',
    'nav.movements': 'Movements',
    'nav.sales': 'Sales',
    'nav.alerts': 'Alerts',
    'nav.suppliers': 'Suppliers',
    'nav.categories': 'Categories',
    'nav.settings': 'Settings',
    'profile.settings': 'Settings',
    'profile.language': 'Language',
    'profile.darkMode': 'Dark mode',
    'profile.logout': 'Log out',
    'profile.themeSaved': 'Theme updated successfully.',
    'profile.languageSaved': 'Language updated successfully.',
    'profile.themeUpdateError': 'Error updating theme.',
    'profile.languageUpdateError': 'Error updating language.',
    'profile.notificationsMarkedAsRead': 'Notifications marked as read.',
    'profile.notificationsReadError': 'Error updating notifications.',
    'language.pt': 'Portuguese',
    'language.en': 'English',
    'language.fr': 'French',
    'language.es': 'Spanish',
    'role.admin': 'Administrator',
  },
  fr: {
    'app.searchPlaceholder': 'Rechercher produits, SKU, catégories...',
    'app.inventoryManagement': 'Gestion des stocks',
    'app.activeOrganization': 'Organisation active',
    'app.noResultsFound': 'Aucun résultat trouvé.',
    'app.stockAlerts': 'Alertes de stock',
    'app.itemsRequiringImmediateAction': 'Éléments nécessitant une action immédiate',
    'app.noAlertsAtTheMoment': 'Aucune alerte pour le moment.',
    'app.stockLabel': 'Stock',
    'app.minimumLabel': 'Minimum',
    'app.viewAlerts': 'Voir les alertes',
    'app.markAllAsRead': 'Tout marquer comme lu',
    'app.entryAction': 'Enregistrer entrée',
    'app.critical': 'Rupture',
    'app.low': 'Stock faible',
    'app.total': 'Total',
    'nav.dashboard': 'Tableau de bord',
    'nav.products': 'Produits',
    'nav.stock': 'Stock',
    'nav.movements': 'Mouvements',
    'nav.sales': 'Ventes',
    'nav.alerts': 'Alertes',
    'nav.suppliers': 'Fournisseurs',
    'nav.categories': 'Catégories',
    'nav.settings': 'Paramètres',
    'profile.settings': 'Paramètres',
    'profile.language': 'Langue',
    'profile.darkMode': 'Mode sombre',
    'profile.logout': 'Se déconnecter',
    'profile.themeSaved': 'Thème mis à jour avec succès.',
    'profile.languageSaved': 'Langue mise à jour avec succès.',
    'profile.themeUpdateError': 'Erreur lors de la mise à jour du thème.',
    'profile.languageUpdateError': 'Erreur lors de la mise à jour de la langue.',
    'profile.notificationsMarkedAsRead': 'Notifications marquées comme lues.',
    'profile.notificationsReadError': 'Erreur lors de la mise à jour des notifications.',
    'language.pt': 'Portugais',
    'language.en': 'Anglais',
    'language.fr': 'Français',
    'language.es': 'Espagnol',
    'role.admin': 'Administrateur',
  },
  es: {
    'app.searchPlaceholder': 'Buscar productos, SKU, categorías...',
    'app.inventoryManagement': 'Gestión de inventario',
    'app.activeOrganization': 'Organización activa',
    'app.noResultsFound': 'No se encontraron resultados.',
    'app.stockAlerts': 'Alertas de inventario',
    'app.itemsRequiringImmediateAction': 'Ítems que requieren acción inmediata',
    'app.noAlertsAtTheMoment': 'No hay alertas en este momento.',
    'app.stockLabel': 'Stock',
    'app.minimumLabel': 'Mínimo',
    'app.viewAlerts': 'Ver alertas',
    'app.markAllAsRead': 'Marcar todo como leído',
    'app.entryAction': 'Registrar entrada',
    'app.critical': 'Sin stock',
    'app.low': 'Stock bajo',
    'app.total': 'Total',
    'nav.dashboard': 'Dashboard',
    'nav.products': 'Productos',
    'nav.stock': 'Inventario',
    'nav.movements': 'Movimientos',
    'nav.sales': 'Ventas',
    'nav.alerts': 'Alertas',
    'nav.suppliers': 'Proveedores',
    'nav.categories': 'Categorías',
    'nav.settings': 'Configuración',
    'profile.settings': 'Configuración',
    'profile.language': 'Idioma',
    'profile.darkMode': 'Modo oscuro',
    'profile.logout': 'Cerrar sesión',
    'profile.themeSaved': 'Tema actualizado con éxito.',
    'profile.languageSaved': 'Idioma actualizado con éxito.',
    'profile.themeUpdateError': 'Error al actualizar el tema.',
    'profile.languageUpdateError': 'Error al actualizar el idioma.',
    'profile.notificationsMarkedAsRead': 'Notificaciones marcadas como leídas.',
    'profile.notificationsReadError': 'Error al actualizar notificaciones.',
    'language.pt': 'Portugués',
    'language.en': 'Inglés',
    'language.fr': 'Francés',
    'language.es': 'Español',
    'role.admin': 'Administrador',
  },
}

type I18nContextValue = {
  locale: LanguagePreference
  t: (key: TranslationKey, fallback?: string) => string
}

const I18nContext = createContext<I18nContextValue | null>(null)

export function I18nProvider({ children }: { children: ReactNode }) {
  const { user } = useAuthUser()
  const { settings } = useUserSettings(user?.uid)

  const locale = settings.languagePreference || 'pt'

  useEffect(() => {
    document.documentElement.lang = locale
  }, [locale])

  const value = useMemo<I18nContextValue>(
    () => ({
      locale,
      t: (key, fallback) => translations[locale]?.[key] || fallback || key,
    }),
    [locale],
  )

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>
}

export function useI18n() {
  const context = useContext(I18nContext)

  if (!context) {
    throw new Error('useI18n must be used within I18nProvider')
  }

  return context
}