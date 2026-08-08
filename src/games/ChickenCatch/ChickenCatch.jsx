import { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import GameHeader from '../../components/games/GameHeader.jsx'
import ScoreBoard from '../../components/games/ScoreBoard.jsx'
import GameResult from '../../components/games/GameResult.jsx'
import { useStorage } from '../../hooks/useStorage.js'
import { randomInt } from '../../utils/random.js'
import { finishGameSession, XP_PER_ROUND_WIN } from '../../utils/gameStats.js'
import sounds from '../../utils/sounds.js'

const TOTAL_ROUNDS = 5
const ROUND_SECONDS = 10

function randomPos() {
  return { x: randomInt(10, 90), y: randomInt(15, 85) }
}

export default function ChickenCatch({ playerNames, gameMeta }) {
  const storageApi = useStorage()
  const arenaRef = useRef(null)

  const [round, setRound] = useState(1)
  const [scores, setScores] = useState({ p1: 0, p2: 0 })
  const [chickenPos, setChickenPos] = useState(randomPos)
  const [decoyPos, setDecoyPos] = useState(null)
  const [chickenVisible, setChickenVisible] = useState(true)
  const [chickenSize, setChickenSize] = useState(52)
  const [secondsLeft, setSecondsLeft] = useState(ROUND_SECONDS)
  const [roundWinner, setRoundWinner] = useState(null)
  const [finished, setFinished] = useState(false)
  const [sessionResult, setSessionResult] = useState(null)
  const [startedAt] = useState(() => Date.now())

  const resolvedRef = useRef(false)
  const moveIntervalRef = useRef(null)
  const visIntervalRef = useRef(null)
  const countdownRef = useRef(null)
  const scoresRef = useRef(scores)
  useEffect(() => {
    scoresRef.current = scores
  }, [scores])

  const speedMs = Math.max(650, 1500 - round * 150)
  const size = Math.max(30, 56 - round * 4)

  useEffect(() => {
    resolvedRef.current = false
    setRoundWinner(null)
    setSecondsLeft(ROUND_SECONDS)
    setChickenSize(size)
    setChickenPos(randomPos())
    setDecoyPos(Math.random() > 0.5 ? randomPos() : null)
    setChickenVisible(true)

    moveIntervalRef.current = setInterval(() => {
      setChickenPos(randomPos())
      setDecoyPos(round >= 2 && Math.random() > 0.4 ? randomPos() : null)
    }, speedMs)

    visIntervalRef.current = setInterval(() => {
      if (round >= 3) {
        setChickenVisible(false)
        setTimeout(() => setChickenVisible(true), 350)
      }
    }, speedMs * 2)

    countdownRef.current = setInterval(() => {
      setSecondsLeft((s) => {
        if (s <= 1) {
          clearInterval(countdownRef.current)
          if (!resolvedRef.current) endRound(null)
          return 0
        }
        return s - 1
      })
    }, 1000)

    return () => {
      clearInterval(moveIntervalRef.current)
      clearInterval(visIntervalRef.current)
      clearInterval(countdownRef.current)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [round])

  const endRound = (winner) => {
    if (resolvedRef.current) return
    resolvedRef.current = true
    clearInterval(moveIntervalRef.current)
    clearInterval(visIntervalRef.current)
    clearInterval(countdownRef.current)
    setRoundWinner(winner)
    if (winner) {
      sounds.win()
      setScores((s) => ({ ...s, [winner]: s[winner] + 1 }))
    }

    setTimeout(() => {
      if (round >= TOTAL_ROUNDS) finishMatch(winner)
      else setRound((r) => r + 1)
    }, 1100)
  }

  const handleTap = (e) => {
    if (resolvedRef.current || finished || !chickenVisible) return
    const rect = arenaRef.current.getBoundingClientRect()
    const clientX = e.clientX ?? e.touches?.[0]?.clientX
    const clientY = e.clientY ?? e.touches?.[0]?.clientY
    if (clientX === undefined) return
    const xPct = ((clientX - rect.left) / rect.width) * 100
    const yPct = ((clientY - rect.top) / rect.height) * 100

    const dist = Math.hypot(xPct - chickenPos.x, yPct - chickenPos.y)
    const hitThreshold = 9
    if (dist <= hitThreshold) {
      const player = clientX - rect.left < rect.width / 2 ? 'p1' : 'p2'
      endRound(player)
    }
  }

  const finishMatch = () => {
    setFinished(true)
    const finalScores = scoresRef.current
    const winner = finalScores.p1 === finalScores.p2 ? null : finalScores.p1 > finalScores.p2 ? 'p1' : 'p2'
    const durationMs = Date.now() - startedAt

    const result = finishGameSession({
      storageApi,
      gameId: 'chicken-catch',
      durationMs,
      patchEntry: (entry) => ({
        ...entry,
        played: entry.played + 1,
        wins: winner ? { ...entry.wins, [winner]: entry.wins[winner] + 1 } : entry.wins,
        roundsWon: {
          p1: entry.roundsWon.p1 + finalScores.p1,
          p2: entry.roundsWon.p2 + finalScores.p2,
        },
      }),
    })
    setSessionResult({ winner, ...result })
  }

  const handlePlayAgain = () => {
    setScores({ p1: 0, p2: 0 })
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

      <div className="mb-3 flex items-center justify-between text-xs text-zinc-500">
        <span>{playerNames.player1} ⟵</span>
        <span className="font-bold text-accent">{secondsLeft}s</span>
        <span>⟶ {playerNames.player2}</span>
      </div>

      <div
        ref={arenaRef}
        onPointerDown={handleTap}
        className="relative h-80 w-full overflow-hidden rounded-2xl border border-white/10 bg-card2"
        style={{ touchAction: 'none' }}
      >
        <div className="absolute inset-y-0 left-1/2 w-px bg-white/5" />

        {decoyPos && (
          <span
            className="pointer-events-none absolute select-none opacity-60"
            style={{
              left: `${decoyPos.x}%`,
              top: `${decoyPos.y}%`,
              fontSize: chickenSize * 0.8,
              transform: 'translate(-50%, -50%)',
            }}
          >
            🐓
          </span>
        )}

        <AnimatePresence>
          {chickenVisible && !roundWinner && (
            <motion.span
              key={`${chickenPos.x}-${chickenPos.y}`}
              initial={{ scale: 0.6, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.6, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="pointer-events-none absolute select-none"
              style={{
                left: `${chickenPos.x}%`,
                top: `${chickenPos.y}%`,
                fontSize: chickenSize,
                transform: 'translate(-50%, -50%)',
              }}
            >
              🐔
            </motion.span>
          )}
        </AnimatePresence>

        {roundWinner && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/40">
            <p className="font-display text-2xl font-black text-accent">
              {playerNames[roundWinner]} 🏆
            </p>
          </div>
        )}
        {!roundWinner && secondsLeft === 0 && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/40">
            <p className="font-display text-xl font-black text-zinc-300">ولا حد!</p>
          </div>
        )}
      </div>

      <p className="mt-6 text-center text-xs text-zinc-600">دوس على الفرخة قبل الطرف التاني</p>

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
