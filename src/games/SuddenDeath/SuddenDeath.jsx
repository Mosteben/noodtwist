import { useCallback, useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import GameHeader from '../../components/games/GameHeader.jsx'
import PlayerPanel from '../../components/games/PlayerPanel.jsx'
import GameResult from '../../components/games/GameResult.jsx'
import { useStorage } from '../../hooks/useStorage.js'
import { randomInt } from '../../utils/random.js'
import { finishGameSession, XP_PER_WIN } from '../../utils/gameStats.js'
import sounds from '../../utils/sounds.js'

// One life. One round. The tensest game in NoodTwist: a handful of fake
// red flashes (pure psychological pressure — press during one and you're
// out) lead up to a single real green signal. Whoever presses correctly
// first wins the whole match. No rounds, no best-of.
export default function SuddenDeath({ playerNames, gameMeta }) {
  const storageApi = useStorage()

  const [phase, setPhase] = useState('countdown') // countdown | armed | flash | go | result
  const [countdown, setCountdown] = useState(3)
  const [shakeKey, setShakeKey] = useState(0)
  const [tension, setTension] = useState(0) // increases with each fake flash, used for visual intensity
  const [roundInfo, setRoundInfo] = useState(null)
  const [finished, setFinished] = useState(false)
  const [sessionResult, setSessionResult] = useState(null)
  const [startedAt] = useState(() => Date.now())

  const goTimeRef = useRef(null)
  const resolvedRef = useRef(false)
  const timeoutsRef = useRef([])

  const clearTimers = () => {
    timeoutsRef.current.forEach((id) => clearTimeout(id))
    timeoutsRef.current = []
  }

  const startMatch = useCallback(() => {
    clearTimers()
    resolvedRef.current = false
    setRoundInfo(null)
    setTension(0)
    setCountdown(3)
    setPhase('countdown')

    let t = 0
    ;[2, 1, 0].forEach((n) => {
      t += 500
      const id = setTimeout(() => {
        if (n === 0) setPhase('armed')
        else setCountdown(n)
      }, t)
      timeoutsRef.current.push(id)
    })

    const fakeCount = randomInt(2, 4)
    for (let i = 0; i < fakeCount; i++) {
      t += randomInt(500, 1100)
      const flashAt = t
      const flashId = setTimeout(() => {
        setPhase('flash')
        setTension((n) => n + 1)
        setShakeKey((k) => k + 1)
        sounds.falseStart()
        const offId = setTimeout(() => setPhase('armed'), 220)
        timeoutsRef.current.push(offId)
      }, flashAt)
      timeoutsRef.current.push(flashId)
      t += 220
    }

    t += randomInt(700, 1400)
    const goId = setTimeout(() => {
      setPhase('go')
      goTimeRef.current = Date.now()
      sounds.go()
    }, t)
    timeoutsRef.current.push(goId)
  }, [])

  useEffect(() => {
    startMatch()
    return clearTimers
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const handlePress = (player) => {
    if (resolvedRef.current || finished) return

    if (phase !== 'go') {
      // Pressed during a fake flash, or during a quiet lull — either way,
      // one life, instant elimination.
      resolvedRef.current = true
      clearTimers()
      const winner = player === 'p1' ? 'p2' : 'p1'
      sounds.lose()
      setPhase('result')
      setRoundInfo({ winner, reactionMs: null, eliminated: player })
      finishMatch(winner)
      return
    }

    resolvedRef.current = true
    clearTimers()
    const reactionMs = Date.now() - goTimeRef.current
    sounds.win()
    setPhase('result')
    setRoundInfo({ winner: player, reactionMs, eliminated: null })
    finishMatch(player)
  }

  const finishMatch = (winner) => {
    setFinished(true)
    const durationMs = Date.now() - startedAt
    const result = finishGameSession({
      storageApi,
      gameId: 'sudden-death',
      durationMs,
      patchEntry: (entry) => ({
        ...entry,
        played: entry.played + 1,
        wins: { ...entry.wins, [winner]: entry.wins[winner] + 1 },
      }),
    })
    setSessionResult({ winner, ...result })
  }

  const handlePlayAgain = () => {
    setFinished(false)
    setSessionResult(null)
    startMatch()
  }

  const winnerName = sessionResult?.winner ? playerNames[sessionResult.winner] : null

  const centerLabel =
    phase === 'countdown'
      ? countdown
      : phase === 'flash'
        ? '🚨 مش دلوقتي!'
        : phase === 'go'
          ? '🟢 دلوقتي!'
          : phase === 'armed'
            ? '...'
            : null

  return (
    <div className="mx-auto max-w-2xl px-5 pb-24 pt-8">
      <GameHeader
        title={gameMeta.title}
        icon={gameMeta.icon}
        right={
          <span className="rounded-full border border-red-500/30 bg-red-500/10 px-2 py-0.5 text-[10px] font-bold text-red-400">
            💥 حياة واحدة
          </span>
        }
      />

      <motion.div
        key={shakeKey}
        animate={phase === 'flash' ? { x: [0, -6, 6, -6, 6, 0] } : { x: 0 }}
        transition={{ duration: 0.35 }}
      >
        <div
          className={`mb-6 flex h-28 items-center justify-center rounded-2xl border-2 transition-colors ${
            phase === 'flash'
              ? 'border-red-500 bg-red-500/10'
              : phase === 'go'
                ? 'border-accent bg-accent/10'
                : 'border-white/10 bg-card2'
          }`}
        >
          <AnimatePresence mode="wait">
            <motion.p
              key={phase === 'result' ? 'result' : `${phase}-${centerLabel}`}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className={`font-display text-3xl font-black ${
                phase === 'flash' ? 'text-red-400' : phase === 'go' ? 'text-accent' : 'text-white'
              }`}
            >
              {phase === 'result'
                ? roundInfo?.eliminated
                  ? 'خرجت! 💀'
                  : `${playerNames[roundInfo.winner]} 🏆 ${roundInfo.reactionMs}ms`
                : centerLabel}
            </motion.p>
          </AnimatePresence>
        </div>
      </motion.div>

      <div className="grid grid-cols-2 gap-3">
        <PlayerPanel
          label={playerNames.player1}
          onAction={() => handlePress('p1')}
          disabled={phase === 'result' || finished}
          tone={phase === 'go' ? 'go' : phase === 'flash' ? 'lose' : 'wait'}
        />
        <PlayerPanel
          label={playerNames.player2}
          onAction={() => handlePress('p2')}
          disabled={phase === 'result' || finished}
          tone={phase === 'go' ? 'go' : phase === 'flash' ? 'lose' : 'wait'}
        />
      </div>

      <p className="mt-6 text-center text-xs text-zinc-600">
        الأحمر فخ — ماتدوسش. الأخضر بس هو الصح. حياة واحدة، مفيش جولة تانية.
      </p>

      {finished && sessionResult && (
        <GameResult
          winnerName={winnerName}
          scoreLine={
            roundInfo?.eliminated
              ? `${playerNames[roundInfo.eliminated]} ضغط في التوقيت الغلط`
              : `رد فعل الفايز: ${roundInfo.reactionMs}ms`
          }
          xpEarned={XP_PER_WIN}
          newAchievements={sessionResult.newAchievements}
          onPlayAgain={handlePlayAgain}
        />
      )}
    </div>
  )
}
