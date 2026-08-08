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
  const [playerNames, setPlayerNamesState] = useState(() => storage.getPlayerNames())
  const [gameStats, setGameStatsState] = useState(() => storage.getGameStats())
  const [favoriteGames, setFavoriteGames] = useState(() => storage.getFavoriteGames())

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

  const setPlayerNames = useCallback((names) => {
    const next = storage.setPlayerNames(names)
    setPlayerNamesState(next)
    return next
  }, [])

  const updateGameStats = useCallback((gameId, patch) => {
    const next = storage.updateGameStats(gameId, patch)
    setGameStatsState(next)
    return next
  }, [])

  const recordGameSession = useCallback((gameId, opts) => {
    const next = storage.recordGameSession(gameId, opts)
    setGameStatsState(next)
    return next
  }, [])

  const toggleFavoriteGame = useCallback((gameId) => {
    const next = storage.toggleFavoriteGame(gameId)
    setFavoriteGames(next)
    return next
  }, [])

  const resetAll = useCallback(() => {
    storage.resetAll()
    setEndingsUnlocked([])
    setAchievementsUnlocked([])
    setStatsState(storage.getStats())
    setFavorites([])
    setSettingsState(storage.getSettings())
    setPlayerNamesState(storage.getPlayerNames())
    setGameStatsState(storage.getGameStats())
    setFavoriteGames([])
  }, [])

  return {
    endingsUnlocked,
    achievementsUnlocked,
    stats,
    favorites,
    settings,
    playerNames,
    gameStats,
    favoriteGames,
    unlockEnding,
    unlockAchievement,
    updateStats,
    toggleFavorite,
    updateSettings,
    setPlayerNames,
    updateGameStats,
    recordGameSession,
    toggleFavoriteGame,
    resetAll,
  }
}

export default useStorage
