import { useCallback, useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import GameHeader from '../../components/games/GameHeader.jsx'
import PlayerPanel from '../../components/games/PlayerPanel.jsx'
import GameResult from '../../components/games/GameResult.jsx'
import { useStorage } from '../../hooks/useStorage.js'
import { randomInt } from '../../utils/random.js'
import { finishGameSession, XP_PER_WIN } from '../../utils/gameStats.js'
import sounds from '../../utils/sounds.js'

const TOTAL_ROUNDS = 5

export default function ReflexBattle({ playerNames, gameMeta }) {
  const storageApi = useStorage()

  const [round, setRound] = useState(1)
  const [phase, setPhase] = useState('countdown') // countdown | wait | now | result
  const [countdown, setCountdown] = useState(3)
  const [scores, setScores] = useState({ p1: 0, p2: 0 })
  const [roundInfo, setRoundInfo] = useState(null)
  const [bestReaction, setBestReaction] = useState(null)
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

  const startRound = useCallback(() => {
    clearTimers()
    resolvedRef.current = false
    setRoundInfo(null)
    setCountdown(3)
    setPhase('countdown')

    let t = 0
    ;[2, 1, 0].forEach((n, i) => {
      t += 500
      const id = setTimeout(() => {
        if (n === 0) {
          setPhase('wait')
        } else {
          setCountdown(n)
        }
      }, t)
      timeoutsRef.current.push(id)
    })

    t += randomInt(1200, 3200)
    const nowId = setTimeout(() => {
      setPhase('now')
      goTimeRef.current = Date.now()
      sounds.go()
    }, t)
    timeoutsRef.current.push(nowId)
  }, [])

  useEffect(() => {
    startRound()
    return clearTimers
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [round])

  const handlePress = (player) => {
    if (resolvedRef.current || finished) return

    if (phase !== 'now') {
      resolvedRef.current = true
      clearTimers()
      const winner = player === 'p1' ? 'p2' : 'p1'
      sounds.falseStart()
      setPhase('result')
      setRoundInfo({ winner, reactionMs: null, falseStart: player })
      setScores((s) => ({ ...s, [winner]: s[winner] + 1 }))
      return
    }

    resolvedRef.current = true
    const reactionMs = Date.now() - goTimeRef.current
    setBestReaction((b) => (b === null ? reactionMs : Math.min(b, reactionMs)))
    sounds.win()
    setPhase('result')
    setRoundInfo({ winner: player, reactionMs, falseStart: null })
    setScores((s) => ({ ...s, [player]: s[player] + 1 }))
  }

  useEffect(() => {
    if (phase !== 'result') return undefined
    const id = setTimeout(() => {
      if (round >= TOTAL_ROUNDS) finishMatch()
      else setRound((r) => r + 1)
    }, 1600)
    return () => clearTimeout(id)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase])

  const finishMatch = () => {
    setFinished(true)
    const winner = scores.p1 === scores.p2 ? null : scores.p1 > scores.p2 ? 'p1' : 'p2'
    const durationMs = Date.now() - startedAt

    const result = finishGameSession({
      storageApi,
      gameId: 'reflex-battle',
      durationMs,
      patchEntry: (entry) => ({
        ...entry,
        played: entry.played + 1,
        wins: winner ? { ...entry.wins, [winner]: entry.wins[winner] + 1 } : entry.wins,
        bestReactionMs:
          bestReaction !== null
            ? entry.bestReactionMs === null
              ? bestReaction
              : Math.min(entry.bestReactionMs, bestReaction)
            : entry.bestReactionMs,
      }),
    })
    setSessionResult({ winner, ...result })
  }

  const handlePlayAgain = () => {
    setScores({ p1: 0, p2: 0 })
    setRound(1)
    setFinished(false)
    setSessionResult(null)
    setBestReaction(null)
  }

  const winnerName = sessionResult?.winner ? playerNames[sessionResult.winner] : null

  const centerLabel =
    phase === 'countdown' ? countdown : phase === 'wait' ? 'WAIT...' : phase === 'now' ? '🔥 NOW!' : null

  return (
    <div className="mx-auto max-w-2xl px-5 pb-24 pt-8">
      <GameHeader title={gameMeta.title} icon={gameMeta.icon} />

      <div className="mb-6 flex items-center justify-center gap-6 text-center">
        <div>
          <p className="text-xs text-zinc-500">{playerNames.player1}</p>
          <p className="font-display text-3xl font-black text-accent">{scores.p1}</p>
        </div>
        <span className="text-xs text-zinc-600">Best of {TOTAL_ROUNDS}</span>
        <div>
          <p className="text-xs text-zinc-500">{playerNames.player2}</p>
          <p className="font-display text-3xl font-black text-accent">{scores.p2}</p>
        </div>
      </div>

      <div className="mb-6 flex h-24 items-center justify-center">
        <AnimatePresence mode="wait">
          <motion.p
            key={phase === 'result' ? `result-${round}` : `${phase}-${centerLabel}`}
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            className={`font-display text-4xl font-black ${phase === 'now' ? 'text-accent' : 'text-white'}`}
          >
            {phase === 'result'
              ? roundInfo?.falseStart
                ? 'FALSE START'
                : `${playerNames[roundInfo.winner]} 🏆 ${roundInfo.reactionMs}ms`
              : centerLabel}
          </motion.p>
        </AnimatePresence>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <PlayerPanel
          label={playerNames.player1}
          onAction={() => handlePress('p1')}
          disabled={phase === 'result' || finished}
          tone={phase === 'now' ? 'go' : 'wait'}
        />
        <PlayerPanel
          label={playerNames.player2}
          onAction={() => handlePress('p2')}
          disabled={phase === 'result' || finished}
          tone={phase === 'now' ? 'go' : 'wait'}
        />
      </div>

      {finished && sessionResult && (
        <GameResult
          winnerName={winnerName || 'تعادل'}
          isTie={!sessionResult.winner}
          scoreLine={`${playerNames.player1} ${scores.p1} — ${scores.p2} ${playerNames.player2}`}
          reactionTime={bestReaction}
          xpEarned={sessionResult.winner ? XP_PER_WIN : 0}
          newAchievements={sessionResult.newAchievements}
          onPlayAgain={handlePlayAgain}
        />
      )}
    </div>
  )
}
