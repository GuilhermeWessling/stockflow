import { useEffect, useState } from 'react'
import {
  defaultSettings,
  subscribeToUserSettings,
  type UserSettings,
} from '../services/settings'

export function useUserSettings(userId?: string) {
  const [settings, setSettings] = useState<UserSettings>(defaultSettings)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!userId) {
      setSettings(defaultSettings)
      setLoading(false)
      return
    }

    setLoading(true)

    const unsubscribe = subscribeToUserSettings(userId, (loadedSettings) => {
      setSettings(loadedSettings)
      setLoading(false)
    })

    return () => unsubscribe()
  }, [userId])

  return { settings, loading }
}