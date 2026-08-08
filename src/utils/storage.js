// Central localStorage access. Nothing in the app should touch
// window.localStorage directly outside of this file.

const KEYS = {
  ENDINGS: 'noodtwist_endings',
  ACHIEVEMENTS: 'noodtwist_achievements',
  STATS: 'noodtwist_stats',
  FAVORITES: 'noodtwist_favorites',
  SETTINGS: 'noodtwist_settings',
  DAILY: 'noodtwist_daily',
  // --- Nood Games additions ---
  PLAYER_NAMES: 'noodtwist_player_names',
  GAME_STATS: 'noodtwist_game_stats',
  FAVORITE_GAMES: 'noodtwist_favorite_games',
}

function safeGet(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key)
    if (raw === null) return fallback
    return JSON.parse(raw)
  } catch {
    return fallback
  }
}

function safeSet(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value))
    return true
  } catch {
    return false
  }
}

export const defaultStats = {
  runsStarted: 0,
  runsFinished: 0,
  choicesMade: 0,
  timeouts: 0,
  fastestEndingMs: null,
  lastEndingMs: null,
  arcsVisited: {},
}

export const defaultSettings = {
  soundEnabled: true,
  musicEnabled: true,
  reducedMotion: false,
}

export const defaultPlayerNames = {
  player1: 'Player 1',
  player2: 'Player 2',
}

// Per-game aggregate stats, keyed by gameId (e.g. "dont-touch").
// Shape per game: { played, wins: { p1, p2 }, bestReactionMs, roundsWon, xp }
export const defaultGameStatsEntry = {
  played: 0,
  wins: { p1: 0, p2: 0 },
  bestReactionMs: null,
  roundsWon: { p1: 0, p2: 0 },
  xp: 0,
}

// Overall (cross-game) stats used by the Statistics page.
export const defaultGameStats = {
  totalGamesPlayed: 0,
  totalPlayTimeMs: 0,
  lastPlayedGameId: null,
  byGame: {},
}

export const storage = {
  getEndings: () => safeGet(KEYS.ENDINGS, []),
  unlockEnding: (endingId) => {
    const endings = new Set(safeGet(KEYS.ENDINGS, []))
    const isNew = !endings.has(endingId)
    endings.add(endingId)
    safeSet(KEYS.ENDINGS, Array.from(endings))
    return isNew
  },

  getAchievements: () => safeGet(KEYS.ACHIEVEMENTS, []),
  unlockAchievement: (achievementId) => {
    const list = new Set(safeGet(KEYS.ACHIEVEMENTS, []))
    const isNew = !list.has(achievementId)
    list.add(achievementId)
    safeSet(KEYS.ACHIEVEMENTS, Array.from(list))
    return isNew
  },

  getStats: () => ({ ...defaultStats, ...safeGet(KEYS.STATS, {}) }),
  setStats: (stats) => safeSet(KEYS.STATS, stats),
  updateStats: (updater) => {
    const current = { ...defaultStats, ...safeGet(KEYS.STATS, {}) }
    const next = updater(current)
    safeSet(KEYS.STATS, next)
    return next
  },

  getFavorites: () => safeGet(KEYS.FAVORITES, []),
  toggleFavorite: (endingId) => {
    const favs = new Set(safeGet(KEYS.FAVORITES, []))
    if (favs.has(endingId)) favs.delete(endingId)
    else favs.add(endingId)
    safeSet(KEYS.FAVORITES, Array.from(favs))
    return Array.from(favs)
  },

  getSettings: () => ({ ...defaultSettings, ...safeGet(KEYS.SETTINGS, {}) }),
  setSettings: (settings) => safeSet(KEYS.SETTINGS, settings),

  getDailyRecord: () => safeGet(KEYS.DAILY, null),
  setDailyRecord: (record) => safeSet(KEYS.DAILY, record),

  // --- Nood Games additions ---

  getPlayerNames: () => ({ ...defaultPlayerNames, ...safeGet(KEYS.PLAYER_NAMES, {}) }),
  setPlayerNames: (names) => {
    const next = { ...defaultPlayerNames, ...names }
    safeSet(KEYS.PLAYER_NAMES, next)
    return next
  },

  getGameStats: () => {
    const raw = safeGet(KEYS.GAME_STATS, {})
    return { ...defaultGameStats, ...raw, byGame: { ...(raw.byGame || {}) } }
  },
  // Updates overall + per-game stats for a single game in one write.
  // patch: (perGameEntry) => nextPerGameEntry
  updateGameStats: (gameId, patch) => {
    const current = storage.getGameStats()
    const currentEntry = { ...defaultGameStatsEntry, ...(current.byGame[gameId] || {}) }
    const nextEntry = patch(currentEntry)
    const next = {
      ...current,
      byGame: { ...current.byGame, [gameId]: nextEntry },
    }
    safeSet(KEYS.GAME_STATS, next)
    return next
  },
  recordGameSession: (gameId, { durationMs = 0 } = {}) => {
    const current = storage.getGameStats()
    const next = {
      ...current,
      totalGamesPlayed: current.totalGamesPlayed + 1,
      totalPlayTimeMs: current.totalPlayTimeMs + durationMs,
      lastPlayedGameId: gameId,
    }
    safeSet(KEYS.GAME_STATS, next)
    return next
  },

  getFavoriteGames: () => safeGet(KEYS.FAVORITE_GAMES, []),
  toggleFavoriteGame: (gameId) => {
    const favs = new Set(safeGet(KEYS.FAVORITE_GAMES, []))
    if (favs.has(gameId)) favs.delete(gameId)
    else favs.add(gameId)
    safeSet(KEYS.FAVORITE_GAMES, Array.from(favs))
    return Array.from(favs)
  },

  resetAll: () => {
    Object.values(KEYS).forEach((k) => window.localStorage.removeItem(k))
  },
}

export default storage
