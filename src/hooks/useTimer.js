import { useEffect, useRef, useState, useCallback } from 'react'

// Countdown timer in seconds. Calls onExpire once when it hits zero.
// `resetKey` lets the caller restart the timer whenever the scene changes.
export function useTimer({ seconds, onExpire, onTick, resetKey, paused = false }) {
  const [remaining, setRemaining] = useState(seconds)
  const expiredRef = useRef(false)

  useEffect(() => {
    setRemaining(seconds)
    expiredRef.current = false
  }, [resetKey, seconds])

  useEffect(() => {
    if (paused) return undefined
    if (remaining <= 0) {
      if (!expiredRef.current) {
        expiredRef.current = true
        onExpire?.()
      }
      return undefined
    }
    const id = setTimeout(() => {
      setRemaining((r) => r - 1)
      onTick?.(remaining - 1)
    }, 3000)
    return () => clearTimeout(id)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [remaining, paused, resetKey])

  const stop = useCallback(() => {
    expiredRef.current = true
  }, [])

  return { remaining, stop, percent: seconds > 0 ? (remaining / seconds) * 100 : 0 }
}

export default useTimer
