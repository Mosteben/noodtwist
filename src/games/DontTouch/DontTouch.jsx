import { useCallback, useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import GameHeader from '../../components/games/GameHeader.jsx'
import ScoreBoard from '../../components/games/ScoreBoard.jsx'
import PlayerPanel from '../../components/games/PlayerPanel.jsx'
import GameResult from '../../components/games/GameResult.jsx'
import { useStorage } from '../../hooks/useStorage.js'
import { randomInt } from '../../utils/random.js'
import { finishGameSession, XP_PER_WIN } from '../../utils/gameStats.js'
import sounds from '../../utils/sounds.js'

const TOTAL_ROUNDS = 5
const SIGNALS = ['READY', 'WAIT...', 'ALMOST']

export default function DontTouch({ playerNames, gameMeta }) {
  const storageApi = useStorage()

  const [round, setRound] = useState(1)
  const [phase, setPhase] = useState('waiting') // waiting | go | result
  const [signal, setSignal] = useState('READY')
  const [scores, setScores] = useState({ p1: 0, p2: 0 })
  const [roundInfo, setRoundInfo] = useState(null) // { winner, reactionMs, falseStart }
  const [hadFalseStart, setHadFalseStart] = useState(false)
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

  // Sets up one round: cycles fake signals, then flips to GO at a random time.
  const startRound = useCallback(() => {
    clearTimers()
    resolvedRef.current = false
    setPhase('waiting')
    setSignal('READY')
    setRoundInfo(null)

    let t = 0
    SIGNALS.forEach((sig, i) => {
      t += randomInt(400, 900)
      const id = setTimeout(() => setSignal(sig), t)
      timeoutsRef.current.push(id)
    })
    t += randomInt(700, 1600)
    const goId = setTimeout(() => {
      setSignal('GO!')
      setPhase('go')
      goTimeRef.current = Date.now()
      sounds.go()
    }, t)
    timeoutsRef.current.push(goId)
  }, [])

  useEffect(() => {
    startRound()
    return clearTimers
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [round])

  const handlePress = (player) => {
    if (resolvedRef.current || finished) return

    if (phase !== 'go') {
      // False start
      resolvedRef.current = true
      clearTimers()
      const winner = player === 'p1' ? 'p2' : 'p1'
      setHadFalseStart(true)
      sounds.falseStart()
      setPhase('result')
      setRoundInfo({ winner, reactionMs: null, falseStart: player })
      setScores((s) => ({ ...s, [winner]: s[winner] + 1 }))
      return
    }

    resolvedRef.current = true
    const reactionMs = Date.now() - goTimeRef.current
    sounds.win()
    setPhase('result')
    setRoundInfo({ winner: player, reactionMs, falseStart: null })
    setScores((s) => ({ ...s, [player]: s[player] + 1 }))
  }

  // Advance to next round or finish after showing the result briefly.
  useEffect(() => {
    if (phase !== 'result') return undefined
    const id = setTimeout(() => {
      if (round >= TOTAL_ROUNDS) {
        finishMatch()
      } else {
        setRound((r) => r + 1)
      }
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
      gameId: 'dont-touch',
      durationMs,
      patchEntry: (entry) => ({
        ...entry,
        played: entry.played + 1,
        wins: winner
          ? { ...entry.wins, [winner]: entry.wins[winner] + 1 }
          : entry.wins,
        noFalseStartWin: entry.noFalseStartWin || (Boolean(winner) && !hadFalseStart),
      }),
    })
    setSessionResult({ winner, ...result })
  }

  const handlePlayAgain = () => {
    setScores({ p1: 0, p2: 0 })
    setRound(1)
    setFinished(false)
    setSessionResult(null)
    setHadFalseStart(false)
  }

  const winnerName = sessionResult?.winner ? playerNames[sessionResult.winner] : null

  return (
    <div className="mx-auto max-w-3xl px-5 pb-24 pt-8">
      <GameHeader title={gameMeta.title} icon={gameMeta.icon} />
      <ScoreBoard
        p1Name={playerNames.player1}
        p2Name={playerNames.player2}
        p1Score={scores.p1}
        p2Score={scores.p2}
        round={Math.min(round, TOTAL_ROUNDS)}
        totalRounds={TOTAL_ROUNDS}
      />

      <div className="mb-4 text-center">
        <AnimatePresence mode="wait">
          <motion.p
            key={phase === 'result' ? `result-${round}` : signal}
            initial={{ opacity: 0, scale: 0.85 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            className={`font-display text-2xl font-black ${
              phase === 'go' ? 'text-accent' : 'text-white'
            }`}
          >
            {phase === 'result'
              ? roundInfo?.falseStart
                ? 'FALSE START'
                : `${playerNames[roundInfo.winner]} 🏆`
              : signal}
          </motion.p>
        </AnimatePresence>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <PlayerPanel
          label={playerNames.player1}
          sublabel={roundInfo?.winner === 'p1' && !roundInfo.falseStart ? `${roundInfo.reactionMs}ms` : null}
          onAction={() => handlePress('p1')}
          disabled={phase === 'result' || finished}
          tone={
            phase === 'result'
              ? roundInfo.winner === 'p1'
                ? roundInfo.falseStart === 'p1'
                  ? 'lose'
                  : 'win'
                : 'default'
              : phase === 'go'
                ? 'go'
                : 'wait'
          }
        />
        <PlayerPanel
          label={playerNames.player2}
          sublabel={roundInfo?.winner === 'p2' && !roundInfo.falseStart ? `${roundInfo.reactionMs}ms` : null}
          onAction={() => handlePress('p2')}
          disabled={phase === 'result' || finished}
          tone={
            phase === 'result'
              ? roundInfo.winner === 'p2'
                ? roundInfo.falseStart === 'p2'
                  ? 'lose'
                  : 'win'
                : 'default'
              : phase === 'go'
                ? 'go'
                : 'wait'
          }
        />
      </div>

      <p className="mt-6 text-center text-xs text-zinc-600">
        ماتدوسش قبل GO! — دوس أول ما تشوفها.
      </p>

      {finished && sessionResult && (
        <GameResult
          winnerName={winnerName || 'تعادل'}
          isTie={!sessionResult.winner}
          scoreLine={`${playerNames.player1} ${scores.p1} — ${scores.p2} ${playerNames.player2}`}
          xpEarned={sessionResult.winner ? XP_PER_WIN : 0}
          newAchievements={sessionResult.newAchievements}
          onPlayAgain={handlePlayAgain}
        />
      )}
    </div>
  )
}
