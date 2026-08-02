// Small deterministic + non-deterministic random helpers.

export function pickRandom(array) {
  if (!array || array.length === 0) return null
  return array[Math.floor(Math.random() * array.length)]
}

export function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min
}

// Simple string hash -> stable integer, used to seed "daily story"
// so every player gets the same arc on the same calendar day.
export function hashString(str) {
  let hash = 0
  for (let i = 0; i < str.length; i++) {
    hash = (hash << 5) - hash + str.charCodeAt(i)
    hash |= 0
  }
  return Math.abs(hash)
}

export function todayKey() {
  const d = new Date()
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`
}

export function seededPick(array, seedStr) {
  if (!array || array.length === 0) return null
  const hash = hashString(seedStr)
  return array[hash % array.length]
}
