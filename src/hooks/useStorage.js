import { useCallback, useState } from 'react'
import storage from '../utils/storage.js'

// Thin reactive layer on top of utils/storage.js so components re-render
// when persisted data changes, without ever touching localStorage directly.
export function useStorage() {
  const [endingsUnlocked, setEndingsUnlocked] = useState(() => storage.getEndings())
  const [achievementsUnlocked, setAchievementsUnlocked] = useState(() => storage.getAchievements())
  const [stats, setStatsState] = useState(() => storage.getStats())
  const [favorites, setFavorites] = useState(() => storage.getFavorites())
  const [settings, setSettingsState] = useState(() => storage.getSettings())

  const unlockEnding = useCallback((endingId) => {
    const isNew = storage.unlockEnding(endingId)
    setEndingsUnlocked(storage.getEndings())
    return isNew
  }, [])

  const unlockAchievement = useCallback((achievementId) => {
    const isNew = storage.unlockAchievement(achievementId)
    setAchievementsUnlocked(storage.getAchievements())
    return isNew
  }, [])

  const updateStats = useCallback((updater) => {
    const next = storage.updateStats(updater)
    setStatsState(next)
    return next
  }, [])

  const toggleFavorite = useCallback((endingId) => {
    const next = storage.toggleFavorite(endingId)
    setFavorites(next)
    return next
  }, [])

  const updateSettings = useCallback((patch) => {
    const next = { ...storage.getSettings(), ...patch }
    storage.setSettings(next)
    setSettingsState(next)
    return next
  }, [])

  const resetAll = useCallback(() => {
    storage.resetAll()
    setEndingsUnlocked([])
    setAchievementsUnlocked([])
    setStatsState(storage.getStats())
    setFavorites([])
    setSettingsState(storage.getSettings())
  }, [])

  return {
    endingsUnlocked,
    achievementsUnlocked,
    stats,
    favorites,
    settings,
    unlockEnding,
    unlockAchievement,
    updateStats,
    toggleFavorite,
    updateSettings,
    resetAll,
  }
}

export default useStorage
