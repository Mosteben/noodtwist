import { useCallback, useMemo, useState } from 'react'
import {
  getScene,
  getStartSceneId,
  getVisibleChoices,
  autoPickChoice,
  resolveNext,
  getTimerSeconds,
} from '../utils/gameEngine.js'
import { totalEndingsCount, secretEndingIds } from '../data/index.js'
import { evaluateAchievements } from '../utils/achievements.js'
import { useStorage } from './useStorage.js'
import storage from '../utils/storage.js'
import sounds from '../utils/sounds.js'

// Central game state machine. Pages (Game.jsx) subscribe to this hook and
// stay purely presentational — all rules live here and in gameEngine.js.
export function useGame(initialArcId) {
  const storageApi = useStorage()
  const [arcId, setArcId] = useState(initialArcId)
  const [sceneId, setSceneId] = useState(() => getStartSceneId(initialArcId))
  const [ending, setEnding] = useState(null)
  const [history, setHistory] = useState([])
  const [startedAt, setStartedAt] = useState(() => Date.now())
  const [newlyUnlockedAchievements, setNewlyUnlockedAchievements] = useState([])
  const [isNewEnding, setIsNewEnding] = useState(false)

  const scene = useMemo(() => getScene(sceneId), [sceneId])

  const visibleChoices = useMemo(
    () =>
      scene
        ? getVisibleChoices(scene, { endingsUnlockedCount: storageApi.endingsUnlocked.length })
        : [],
    [scene, storageApi.endingsUnlocked.length]
  )

  const timerSeconds = scene ? getTimerSeconds(scene) : 10

  const startArc = useCallback((newArcId) => {
    setArcId(newArcId)
    setSceneId(getStartSceneId(newArcId))
    setEnding(null)
    setHistory([])
    setStartedAt(Date.now())
    setNewlyUnlockedAchievements([])
    setIsNewEnding(false)
    storageApi.updateStats((s) => ({ ...s, runsStarted: s.runsStarted + 1 }))
  }, [storageApi])

  const finishWithEnding = useCallback(
    (endingObj) => {
      setEnding(endingObj)
      sounds.ending()
      const elapsedMs = Date.now() - startedAt
      const isNew = storageApi.unlockEnding(endingObj.id)
      setIsNewEnding(isNew)

      const nextStats = storageApi.updateStats((s) => {
        const arcsVisited = { ...s.arcsVisited, [arcId]: true }
        const fastest =
          s.fastestEndingMs === null ? elapsedMs : Math.min(s.fastestEndingMs, elapsedMs)
        return {
          ...s,
          runsFinished: s.runsFinished + 1,
          lastEndingMs: elapsedMs,
          fastestEndingMs: fastest,
          arcsVisited,
        }
      })

      const newly = evaluateAchievements({
        stats: nextStats,
        endingsUnlocked: storage.getEndings(),
        achievementsUnlocked: storage.getAchievements(),
        totalEndings: totalEndingsCount,
        secretEndingIds,
      })

      newly.forEach((id) => storageApi.unlockAchievement(id))
      if (newly.length) {
        setNewlyUnlockedAchievements(newly)
        setTimeout(() => sounds.achievement(), 350)
      }

      return { isNewEnding: isNew, newlyUnlockedAchievements: newly }
    },
    [arcId, startedAt, storageApi]
  )

  const choose = useCallback(
    (choice) => {
      if (!choice) return
      sounds.click()
      storageApi.updateStats((s) => ({ ...s, choicesMade: s.choicesMade + 1 }))
      setHistory((h) => [...h, { sceneId, choiceText: choice.text }])

      const resolved = resolveNext(choice.next)
      if (resolved.type === 'ending' && resolved.ending) {
        finishWithEnding(resolved.ending)
      } else if (resolved.type === 'scene' && resolved.scene) {
        setSceneId(resolved.scene.id)
      }
    },
    [sceneId, finishWithEnding, storageApi]
  )

  const handleTimeout = useCallback(() => {
    sounds.timeout()
    storageApi.updateStats((s) => ({ ...s, timeouts: s.timeouts + 1 }))
    const randomChoice = autoPickChoice(scene, {
      endingsUnlockedCount: storageApi.endingsUnlocked.length,
    })
    choose(randomChoice)
  }, [scene, choose, storageApi])

  const restart = useCallback(() => {
    startArc(arcId)
  }, [arcId, startArc])

  return {
    arcId,
    scene,
    visibleChoices,
    timerSeconds,
    ending,
    history,
    choose,
    handleTimeout,
    startArc,
    restart,
    newlyUnlockedAchievements,
    isNewEnding,
    storageApi,
  }
}

export default useGame
