import { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import GameHeader from '../../components/games/GameHeader.jsx'
import GameResult from '../../components/games/GameResult.jsx'
import { useStorage } from '../../hooks/useStorage.js'
import { randomInt, pickRandom } from '../../utils/random.js'
import { finishGameSession, XP_PER_WIN } from '../../utils/gameStats.js'
import sounds from '../../utils/sounds.js'

const BASE_POWER = 5
const EVENT_DURATION_MS = 4000
const EVENTS = [
  { id: 'DOUBLE_POWER', label: '💪 DOUBLE POWER', color: 'text-accent' },
  { id: 'SLOW_MODE', label: '🐢 SLOW MODE', color: 'text-blue-400' },
  { id: 'CONTROLS_REVERSED', label: '🔄 CONTROLS REVERSED', color: 'text-red-400' },
  { id: 'CHAOS_MODE', label: '🌀 CHAOS MODE', color: 'text-purple-400' },
]

export default function TugOfWar({ playerNames, gameMeta }) {
  const storageApi = useStorage()
  const [position, setPosition] = useState(50) // 0 = p1 side wins, 100 = p2 side wins
  const [activeEvent, setActiveEvent] = useState(null)
  const [winner, setWinner] = useState(null)
  const [finished, setFinished] = useState(false)
  const [sessionResult, setSessionResult] = useState(null)
  const [startedAt] = useState(() => Date.now())
  const eventTimeoutRef = useRef(null)
  const resolvedRef = useRef(false)

  useEffect(() => () => clearTimeout(eventTimeoutRef.current), [])

  const maybeTriggerEvent = () => {
    if (activeEvent) return
    if (Math.random() > 0.16) return
    const ev = pickRandom(EVENTS)
    setActiveEvent(ev)
    eventTimeoutRef.current = setTimeout(() => setActiveEvent(null), EVENT_DURATION_MS)
  }

  const pull = (player) => {
    if (resolvedRef.current) return
    sounds.click()

    let power = BASE_POWER
    if (activeEvent?.id === 'DOUBLE_POWER') power *= 2
    if (activeEvent?.id === 'SLOW_MODE') power = Math.max(1, Math.floor(power / 2))
    if (activeEvent?.id === 'CHAOS_MODE') power = randomInt(2, 10)

    let direction = player === 'p1' ? -1 : 1
    if (activeEvent?.id === 'CONTROLS_REVERSED') direction *= -1

    setPosition((p) => {
      const next = Math.max(0, Math.min(100, p + direction * power))
      if (next <= 0 || next >= 100) {
        resolvedRef.current = true
        clearTimeout(eventTimeoutRef.current)
        setWinner(next <= 0 ? 'p1' : 'p2')
      }
      return next
    })

    maybeTriggerEvent()
  }

  useEffect(() => {
    if (!winner || finished) return
    sounds.win()
    const durationMs = Date.now() - startedAt
    const result = finishGameSession({
      storageApi,
      gameId: 'tug-of-war',
      durationMs,
      patchEntry: (entry) => ({
        ...entry,
        played: entry.played + 1,
        wins: { ...entry.wins, [winner]: entry.wins[winner] + 1 },
      }),
    })
    setSessionResult(result)
    setFinished(true)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [winner])

  const handlePlayAgain = () => {
    setPosition(50)
    setWinner(null)
    setFinished(false)
    setSessionResult(null)
    setActiveEvent(null)
    resolvedRef.current = false
  }

  return (
    <div className="mx-auto max-w-2xl px-5 pb-24 pt-8">
      <GameHeader title={gameMeta.title} icon={gameMeta.icon} />

      <div className="mb-8 flex items-center justify-between text-sm text-zinc-400">
        <span className="font-bold text-white">{playerNames.player1}</span>
        <span className="font-bold text-white">{playerNames.player2}</span>
      </div>

      <div className="relative mb-3 h-10 overflow-hidden rounded-full border border-white/10 bg-card2">
        <div className="absolute inset-y-0 left-1/2 w-px bg-white/10" />
        <motion.div
          className="absolute top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-accent text-lg shadow-glow"
          animate={{ left: `calc(${position}% - 16px)` }}
          transition={{ type: 'spring', stiffness: 200, damping: 20 }}
        >
          🪢
        </motion.div>
      </div>

      <div className="mb-8 h-6 text-center">
        <AnimatePresence mode="wait">
          {activeEvent && (
            <motion.p
              key={activeEvent.id}
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 6 }}
              className={`text-sm font-black ${activeEvent.color}`}
            >
              {activeEvent.label}
            </motion.p>
          )}
        </AnimatePresence>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <motion.button
          whileTap={{ scale: 0.95 }}
          onPointerDown={(e) => {
            e.preventDefault()
            pull('p1')
          }}
          disabled={finished}
          style={{ touchAction: 'none' }}
          className="rounded-2xl border-2 border-white/10 bg-card2 py-10 text-xl font-black text-white active:border-accent"
        >
          PULL!
        </motion.button>
        <motion.button
          whileTap={{ scale: 0.95 }}
          onPointerDown={(e) => {
            e.preventDefault()
            pull('p2')
          }}
          disabled={finished}
          style={{ touchAction: 'none' }}
          className="rounded-2xl border-2 border-white/10 bg-card2 py-10 text-xl font-black text-white active:border-accent"
        >
          PULL!
        </motion.button>
      </div>

      {finished && sessionResult && (
        <GameResult
          winnerName={playerNames[winner]}
          scoreLine="شد الحبل لآخره"
          xpEarned={XP_PER_WIN}
          newAchievements={sessionResult.newAchievements}
          onPlayAgain={handlePlayAgain}
        />
      )}
    </div>
  )
}
