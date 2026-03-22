import { useEffect, useMemo } from 'react'
import { Outlet } from 'react-router-dom'
import { useAuthUser } from '../../hooks/useAuthUser'
import { useUserSettings } from '../../hooks/useUserSettings'
import Header from './Header'
import Sidebar from './Sidebar'

export default function AppLayout() {
  const { user } = useAuthUser()
  const { settings } = useUserSettings(user?.uid)

  const isDarkMode = useMemo(() => {
    if (settings.themePreference === 'dark') return true
    if (settings.themePreference === 'light') return false
    return window.matchMedia('(prefers-color-scheme: dark)').matches
  }, [settings.themePreference])

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDarkMode)
  }, [isDarkMode])

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <Sidebar />

      <div className="min-h-screen lg:pl-[108px]">
        <div className="flex min-h-screen flex-col">
          <Header />

          <main className="flex-1 overflow-y-auto px-4 py-4 sm:px-6 sm:py-6 lg:px-8 lg:py-8">
            <div className="mx-auto w-full max-w-[1600px]">
              <Outlet />
            </div>
          </main>
        </div>
      </div>
    </div>
  )
}