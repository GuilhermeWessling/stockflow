import {
  AlertTriangle,
  ArrowLeftRight,
  FolderOpen,
  LayoutDashboard,
  Package,
  Settings,
  TrendingUp,
  Users,
  Warehouse,
} from 'lucide-react'
import { NavLink } from 'react-router-dom'
import { useAuthUser } from '../../hooks/useAuthUser'
import { useUserSettings } from '../../hooks/useUserSettings'
import { useI18n } from '../providers/I18nProvider'

const menuItems = [
  { labelKey: 'nav.dashboard', path: '/', icon: LayoutDashboard, end: true },
  { labelKey: 'nav.products', path: '/products', icon: Package },
  { labelKey: 'nav.stock', path: '/stock', icon: Warehouse },
  { labelKey: 'nav.movements', path: '/movements', icon: ArrowLeftRight },
  { labelKey: 'nav.sales', path: '/sales', icon: TrendingUp },
  { labelKey: 'nav.alerts', path: '/alerts', icon: AlertTriangle },
  { labelKey: 'nav.suppliers', path: '/suppliers', icon: Users },
  { labelKey: 'nav.categories', path: '/categories', icon: FolderOpen },
  { labelKey: 'nav.settings', path: '/settings', icon: Settings },
] as const

function getInitials(firstName?: string, lastName?: string, fallbackEmail?: string) {
  const first = firstName?.trim()?.charAt(0)?.toUpperCase() || ''
  const last = lastName?.trim()?.charAt(0)?.toUpperCase() || ''

  if (first || last) {
    return `${first}${last}`.trim()
  }

  const fallback = fallbackEmail?.trim()?.charAt(0)?.toUpperCase() || 'U'
  return fallback
}

export default function Sidebar() {
  const { user } = useAuthUser()
  const { settings } = useUserSettings(user?.uid)
  const { t } = useI18n()

  const userEmail = settings.userEmail || user?.email || 'admin@stockflow.com'
  const userName =
    `${settings.firstName || ''} ${settings.lastName || ''}`.trim() ||
    userEmail.split('@')[0]

  const userRole = settings.userRole || t('role.admin')
  const companyName = settings.companyName || 'StockFlow'
  const userInitials = getInitials(settings.firstName, settings.lastName, userEmail)

  return (
    <aside
      className="
        group/sidebar fixed left-0 top-0 z-40 hidden h-screen
        w-[92px] overflow-hidden
        border-r border-slate-200/80 bg-white/95
        shadow-[0_8px_30px_rgba(15,23,42,0.06)]
        backdrop-blur-xl
        transition-[width] duration-300 ease-out
        hover:w-[280px]
        lg:flex lg:flex-col
        dark:border-slate-800/80 dark:bg-slate-950/95
      "
    >
      <div className="flex h-full flex-col px-3 py-4">
        <div className="flex min-h-[68px] items-center">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white shadow-lg shadow-blue-600/20">
            <span className="text-lg font-bold tracking-tight">SF</span>
          </div>

          <div className="ml-4 min-w-0 overflow-hidden">
            <p className="truncate whitespace-nowrap text-base font-semibold text-slate-900 opacity-0 transition-all duration-200 group-hover/sidebar:opacity-100 dark:text-slate-100">
              {companyName}
            </p>
            <p className="truncate whitespace-nowrap text-xs text-slate-500 opacity-0 transition-all duration-200 group-hover/sidebar:opacity-100 dark:text-slate-400">
              {t('app.inventoryManagement')}
            </p>
          </div>
        </div>

        <div className="mt-4">
          <div className="rounded-2xl border border-slate-200 bg-slate-50/90 p-2 dark:border-slate-800 dark:bg-slate-900/80">
            <div className="flex items-center">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-600 dark:bg-amber-950/30 dark:text-amber-300">
                <Package className="h-5 w-5" />
              </div>

              <div className="ml-3 min-w-0 overflow-hidden opacity-0 transition-all duration-200 group-hover/sidebar:opacity-100">
                <p className="truncate whitespace-nowrap text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
                  {t('app.activeOrganization')}
                </p>
                <p className="truncate whitespace-nowrap text-sm font-semibold text-slate-900 dark:text-slate-100">
                  {companyName}
                </p>
              </div>
            </div>
          </div>
        </div>

        <nav className="mt-6 flex-1 space-y-2">
          {menuItems.map((item) => {
            const Icon = item.icon

            return (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.end}
                className={({ isActive }) =>
                  [
                    'flex h-12 items-center rounded-2xl px-3 transition-all duration-200',
                    isActive
                      ? 'bg-blue-50 text-blue-700 shadow-sm dark:bg-blue-950/30 dark:text-blue-300'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-900 dark:hover:text-slate-100',
                  ].join(' ')
                }
              >
                {({ isActive }) => (
                  <>
                    <div
                      className={[
                        'flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition-colors',
                        isActive
                          ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300'
                          : 'text-current',
                      ].join(' ')}
                    >
                      <Icon className="h-5 w-5" />
                    </div>

                    <span className="ml-3 truncate whitespace-nowrap text-sm font-medium opacity-0 transition-all duration-200 group-hover/sidebar:opacity-100">
                      {t(item.labelKey)}
                    </span>
                  </>
                )}
              </NavLink>
            )
          })}
        </nav>

        <div className="mt-4 border-t border-slate-200 pt-4 dark:border-slate-800">
          <div className="flex items-center rounded-2xl px-2 py-2">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-blue-600 text-sm font-semibold text-white shadow-lg shadow-blue-600/20">
              {userInitials}
            </div>

            <div className="ml-3 min-w-0 overflow-hidden opacity-0 transition-all duration-200 group-hover/sidebar:opacity-100">
              <p className="truncate whitespace-nowrap text-sm font-semibold text-slate-900 dark:text-slate-100">
                {userName}
              </p>
              <p className="truncate whitespace-nowrap text-xs text-slate-500 dark:text-slate-400">
                {userRole}
              </p>
              <p className="truncate whitespace-nowrap text-xs text-slate-400 dark:text-slate-500">
                {userEmail}
              </p>
            </div>
          </div>
        </div>
      </div>
    </aside>
  )
}