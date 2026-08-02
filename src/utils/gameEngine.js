import { scenesById, endingsById, arcs, arcList } from '../data/index.js'
import { pickRandom } from './random.js'

export const DEFAULT_TIMER_SECONDS = 10

export function isEndingId(id) {
  return typeof id === 'string' && id.startsWith('ending_')
}

export function getScene(sceneId) {
  return scenesById[sceneId] || null
}

export function getEnding(endingId) {
  return endingsById[endingId] || null
}

export function getArc(arcId) {
  return arcs[arcId] || null
}

export function getStartSceneId(arcId) {
  const arc = arcs[arcId]
  return arc ? arc.startScene : null
}

export function getRandomArcId() {
  const arc = pickRandom(arcList)
  return arc ? arc.id : null
}

// Returns the visible choices for a scene, filtering out any
// conditionally-hidden choices whose requirements aren't met yet.
export function getVisibleChoices(scene, context = {}) {
  if (!scene || !scene.choices) return []
  const endingsUnlockedCount = context.endingsUnlockedCount || 0
  return scene.choices.filter((choice) => {
    if (!choice.requires) return true
    if (choice.requires.minEndings && endingsUnlockedCount < choice.requires.minEndings) {
      return false
    }
    return true
  })
}

export function getTimerSeconds(scene) {
  return scene?.timer || DEFAULT_TIMER_SECONDS
}

// When the timer runs out, the game auto-selects a random visible choice.
export function autoPickChoice(scene, context = {}) {
  const choices = getVisibleChoices(scene, context)
  return pickRandom(choices)
}

export function resolveNext(next) {
  if (isEndingId(next)) {
    return { type: 'ending', ending: getEnding(next) }
  }
  const scene = getScene(next)
  return scene ? { type: 'scene', scene } : { type: 'notfound' }
}

export { arcs, arcList, scenesById, endingsById }
