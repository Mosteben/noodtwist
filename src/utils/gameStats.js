// Shared helpers for recording results and formatting stats across all
// Nood Games. Keeps App-level games consistent without duplicating logic
// in every game component.

import storage from './storage.js'
import { evaluateAchievements } from './achievements.js'
import { totalEndingsCount, secretEndingIds } from '../data/index.js'
import sounds from './sounds.js'

export const XP_PER_WIN = 100
export const XP_PER_ROUND_WIN = 20

// Call at the end of any Nood Game session. Handles: per-game stats update,
// overall session recording, and achievement evaluation/unlocking.
// `patchEntry` receives the current per-game stats entry and must return
// the next entry (same shape as defaultGameStatsEntry, plus any extra
// per-game fields like `noFalseStartWin`).
export function finishGameSession({ storageApi, gameId, durationMs, patchEntry }) {
  const nextGameStats = storageApi.updateGameStats(gameId, patchEntry)
  storageApi.recordGameSession(gameId, { durationMs })

  const newly = evaluateAchievements({
    stats: storageApi.stats,
    endingsUnlocked: storageApi.endingsUnlocked,
    achievementsUnlocked: storageApi.achievementsUnlocked,
    totalEndings: totalEndingsCount,
    secretEndingIds,
    gameStats: nextGameStats,
  })

  newly.forEach((id) => storageApi.unlockAchievement(id))
  if (newly.length) {
    setTimeout(() => sounds.achievement(), 300)
  }

  return { gameStats: nextGameStats, newAchievements: newly }
}

export function formatMs(ms) {
  if (ms === null || ms === undefined) return '—'
  return `${ms}ms`
}

export function formatDuration(ms) {
  if (!ms) return '0 دقيقة'
  const totalMinutes = Math.round(ms / 60000)
  if (totalMinutes < 1) return 'أقل من دقيقة'
  if (totalMinutes < 60) return `${totalMinutes} دقيقة`
  const hours = Math.floor(totalMinutes / 60)
  const mins = totalMinutes % 60
  return `${hours} ساعة${mins ? ` و${mins} دقيقة` : ''}`
}

export function getFavoriteGameId(gameStats) {
  if (!gameStats || !gameStats.byGame) return null
  const entries = Object.entries(gameStats.byGame)
  if (entries.length === 0) return null
  entries.sort((a, b) => b[1].played - a[1].played)
  return entries[0][1].played > 0 ? entries[0][0] : null
}

export default { finishGameSession, formatMs, formatDuration, getFavoriteGameId, XP_PER_WIN, XP_PER_ROUND_WIN }
