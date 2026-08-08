import { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import GameHeader from '../../components/games/GameHeader.jsx'
import ScoreBoard from '../../components/games/ScoreBoard.jsx'
import GameResult from '../../components/games/GameResult.jsx'
import { useStorage } from '../../hooks/useStorage.js'
import { randomInt } from '../../utils/random.js'
import { finishGameSession, XP_PER_ROUND_WIN } from '../../utils/gameStats.js'
import sounds from '../../utils/sounds.js'

const TOTAL_ROUNDS = 10
const ROUND_MS = 4500

function randomPos() {
  return { x: randomInt(12, 88), y: randomInt(18, 82) }
}

export default function Catch({ playerNames, gameMeta }) {
  const storageApi = useStorage()
  const arenaRef = useRef(null)

  const [round, setRound] = useState(1)
  const [scores, setScores] = useState({ p1: 0, p2: 0 })
  const [combo, setCombo] = useState({ p1: 0, p2: 0 })
  const [targetPos, setTargetPos] = useState(randomPos)
  const [feedback, setFeedback] = useState(null) // { text, player }
  const [roundDone, setRoundDone] = useState(false)
  const [finished, setFinished] = useState(false)
  const [sessionResult, setSessionResult] = useState(null)
  const [startedAt] = useState(() => Date.now())

  const resolvedRef = useRef(false)
  const timeoutRef = useRef(null)
  const scoresRef = useRef(scores)
  useEffect(() => {
    scoresRef.current = scores
  }, [scores])

  useEffect(() => {
    resolvedRef.current = false
    setRoundDone(false)
    setFeedback(null)
    setTargetPos(randomPos())

    timeoutRef.current = setTimeout(() => {
      if (!resolvedRef.current) endRound(null)
    }, ROUND_MS)

    return () => clearTimeout(timeoutRef.current)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [round])

  const endRound = (winner) => {
    if (resolvedRef.current) return
    resolvedRef.current = true
    clearTimeout(timeoutRef.current)
    setRoundDone(true)
    if (winner) setScores((s) => ({ ...s, [winner]: s[winner] + 1 }))

    setTimeout(() => {
      if (round >= TOTAL_ROUNDS) finishMatch()
      else setRound((r) => r + 1)
    }, 900)
  }

  const handleTap = (e) => {
    if (resolvedRef.current || finished) return
    const rect = arenaRef.current.getBoundingClientRect()
    const clientX = e.clientX ?? e.touches?.[0]?.clientX
    const clientY = e.clientY ?? e.touches?.[0]?.clientY
    if (clientX === undefined) return
    const xPct = ((clientX - rect.left) / rect.width) * 100
    const yPct = ((clientY - rect.top) / rect.height) * 100
    const player = clientX - rect.left < rect.width / 2 ? 'p1' : 'p2'

    const dist = Math.hypot(xPct - targetPos.x, yPct - targetPos.y)
    if (dist <= 9) {
      sounds.win()
      setCombo((c) => {
        const nextStreak = c[player] + 1
        if (nextStreak >= 3) sounds.combo()
        setFeedback({ text: nextStreak >= 3 ? `COMBO x${nextStreak}` : null, player })
        return { ...c, [player]: nextStreak, [player === 'p1' ? 'p2' : 'p1']: 0 }
      })
      endRound(player)
    } else {
      sounds.falseStart()
      setCombo((c) => ({ ...c, [player]: 0 }))
      setFeedback({ text: 'MISS', player })
      setTimeout(() => setFeedback(null), 500)
    }
  }

  const finishMatch = () => {
    setFinished(true)
    const finalScores = scoresRef.current
    const winner = finalScores.p1 === finalScores.p2 ? null : finalScores.p1 > finalScores.p2 ? 'p1' : 'p2'
    const durationMs = Date.now() - startedAt

    const result = finishGameSession({
      storageApi,
      gameId: 'catch',
      durationMs,
      patchEntry: (entry) => ({
        ...entry,
        played: entry.played + 1,
        wins: winner ? { ...entry.wins, [winner]: entry.wins[winner] + 1 } : entry.wins,
        roundsWon: { p1: entry.roundsWon.p1 + finalScores.p1, p2: entry.roundsWon.p2 + finalScores.p2 },
      }),
    })
    setSessionResult({ winner, ...result })
  }

  const handlePlayAgain = () => {
    setScores({ p1: 0, p2: 0 })
    setCombo({ p1: 0, p2: 0 })
    setRound(1)
    setFinished(false)
    setSessionResult(null)
  }

  const winnerName = sessionResult?.winner ? playerNames[sessionResult.winner] : null

  return (
    <div className="mx-auto max-w-2xl px-5 pb-24 pt-8">
      <GameHeader title={gameMeta.title} icon={gameMeta.icon} />
      <ScoreBoard
        p1Name={playerNames.player1}
        p2Name={playerNames.player2}
        p1Score={scores.p1}
        p2Score={scores.p2}
        round={round}
        totalRounds={TOTAL_ROUNDS}
      />

      <div
        ref={arenaRef}
        onPointerDown={handleTap}
        className="relative h-72 w-full overflow-hidden rounded-2xl border border-white/10 bg-card2"
        style={{ touchAction: 'none' }}
      >
        <div className="absolute inset-y-0 left-1/2 w-px bg-white/5" />

        <AnimatePresence>
          {!roundDone && (
            <motion.span
              key={`${targetPos.x}-${targetPos.y}`}
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.5, opacity: 0 }}
              className="pointer-events-none absolute select-none text-4xl"
              style={{
                left: `${targetPos.x}%`,
                top: `${targetPos.y}%`,
                transform: 'translate(-50%, -50%)',
              }}
            >
              🐟
            </motion.span>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {feedback?.text && (
            <motion.p
              key={feedback.text + feedback.player}
              initial={{ opacity: 0, y: 10, scale: 0.8 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0 }}
              className={`absolute top-4 font-display text-lg font-black ${
                feedback.text === 'MISS' ? 'text-red-400' : 'text-accent'
              } ${feedback.player === 'p1' ? 'left-4' : 'right-4'}`}
            >
              {feedback.text}
            </motion.p>
          )}
        </AnimatePresence>
      </div>

      <div className="mt-3 flex items-center justify-between text-xs text-zinc-500">
        <span>{playerNames.player1} ⟵</span>
        <span>⟶ {playerNames.player2}</span>
      </div>

      {finished && sessionResult && (
        <GameResult
          winnerName={winnerName || 'تعادل'}
          isTie={!sessionResult.winner}
          scoreLine={`${playerNames.player1} ${scores.p1} — ${scores.p2} ${playerNames.player2}`}
          xpEarned={sessionResult.winner ? XP_PER_ROUND_WIN * TOTAL_ROUNDS : 0}
          newAchievements={sessionResult.newAchievements}
          onPlayAgain={handlePlayAgain}
        />
      )}
    </div>
  )
}
