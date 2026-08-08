import { useCallback, useEffect, useRef, useState } from 'react'

// Precise countdown timer (1000ms ticks) for Nood Games.
// Deliberately separate from hooks/useTimer.js, which Plot Twist depends on
// and which ticks every 3000ms — changing that would alter Plot Twist's
// pacing, so mini-games get their own correctly-timed hook instead.
export function useGameTimer({ seconds, onExpire, onTick, resetKey, paused = false }) {
  const [remaining, setRemaining] = useState(seconds)
  const expiredRef = useRef(false)
  const onExpireRef = useRef(onExpire)
  const onTickRef = useRef(onTick)
  onExpireRef.current = onExpire
  onTickRef.current = onTick

  useEffect(() => {
    setRemaining(seconds)
    expiredRef.current = false
  }, [resetKey, seconds])

  useEffect(() => {
    if (paused) return undefined
    if (remaining <= 0) {
      if (!expiredRef.current) {
        expiredRef.current = true
        onExpireRef.current?.()
      }
      return undefined
    }
    const id = setTimeout(() => {
      setRemaining((r) => {
        const next = r - 1
        onTickRef.current?.(next)
        return next
      })
    }, 1000)
    return () => clearTimeout(id)
  }, [remaining, paused, resetKey])

  const stop = useCallback(() => {
    expiredRef.current = true
  }, [])

  return { remaining, stop, percent: seconds > 0 ? (remaining / seconds) * 100 : 0 }
}

// Simple stopwatch for measuring reaction times precisely with Date.now().
export function useStopwatch() {
  const startRef = useRef(null)
  const start = useCallback(() => {
    startRef.current = performance.now()
  }, [])
  const elapsed = useCallback(() => {
    if (startRef.current === null) return 0
    return Math.round(performance.now() - startRef.current)
  }, [])
  const reset = useCallback(() => {
    startRef.current = null
  }, [])
  return { start, elapsed, reset }
}

export default useGameTimer
