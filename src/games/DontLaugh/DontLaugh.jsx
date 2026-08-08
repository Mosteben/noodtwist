import { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import GameHeader from '../../components/games/GameHeader.jsx'
import ScoreBoard from '../../components/games/ScoreBoard.jsx'
import GameResult from '../../components/games/GameResult.jsx'
import { useStorage } from '../../hooks/useStorage.js'
import { pickRandom } from '../../utils/random.js'
import { finishGameSession, XP_PER_WIN } from '../../utils/gameStats.js'
import sounds from '../../utils/sounds.js'

const TOTAL_ROUNDS = 5
const ROUND_SECONDS = 8

const EVENTS = [
  '"هنام بدري بس النهارده" — بعد 17 ساعة: "بكرة أكيد هنام بدري"',
  'حد فاتح 47 تبويب على المتصفح واسم كل واحد فيهم "مهم"',
  'الشخصية بتحاول تاكل شوربة وهي واقفة في الأتوبيس',
  '"هعمل ريجيم من بكرة" — وهو ماسك ساندوتش فول بالإيدين التنين',
  'راجل بيحاول يفهم فاتورة الكهربا وشكله زي اللي بيحل معادلة',
  '"دي آخر مرة أسهر" — الساعة تقول 4 الفجر وهو بيقول كده كل يوم',
  'واحد بيمشي في الشارع وهو مركز في التليفون فيدخل في عمود إنارة',
  '"معلش هاخد تاكسي" — يقعد نص ساعة يفاصل السواق على 5 جنيه',
  'شخص بيحاول يفتح شنطة زيبها اتعطلت قدام ناس كتير',
  '"أنا مبسوط جدًا من غير سبب" — وهو قاعد لوحده بيبص في السقف',
]

export default function DontLaugh({ playerNames, gameMeta }) {
  const storageApi = useStorage()

  const [round, setRound] = useState(1)
  const [scores, setScores] = useState({ p1: 0, p2: 0 })
  const [event, setEvent] = useState(() => pickRandom(EVENTS))
  const [secondsLeft, setSecondsLeft] = useState(ROUND_SECONDS)
  const [roundResult, setRoundResult] = useState(null) // 'p1' | 'p2' | 'draw' | null
  const [finished, setFinished] = useState(false)
  const [sessionResult, setSessionResult] = useState(null)
  const [startedAt] = useState(() => Date.now())

  const resolvedRef = useRef(false)
  const intervalRef = useRef(null)
  const scoresRef = useRef(scores)
  useEffect(() => {
    scoresRef.current = scores
  }, [scores])

  useEffect(() => {
    resolvedRef.current = false
    setRoundResult(null)
    setSecondsLeft(ROUND_SECONDS)
    setEvent(pickRandom(EVENTS))

    intervalRef.current = setInterval(() => {
      setSecondsLeft((s) => {
        if (s <= 1) {
          clearInterval(intervalRef.current)
          if (!resolvedRef.current) endRound('draw')
          return 0
        }
        return s - 1
      })
    }, 1000)

    return () => clearInterval(intervalRef.current)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [round])

  const endRound = (result) => {
    if (resolvedRef.current) return
    resolvedRef.current = true
    clearInterval(intervalRef.current)
    setRoundResult(result)
    if (result === 'p1' || result === 'p2') {
      sounds.lose()
      setScores((s) => ({ ...s, [result]: s[result] + 1 }))
    }

    setTimeout(() => {
      if (round >= TOTAL_ROUNDS) finishMatch()
      else setRound((r) => r + 1)
    }, 1400)
  }

  const handleLaughed = (player) => {
    if (resolvedRef.current || finished) return
    // The player who laughs loses; the other player wins the round.
    const winner = player === 'p1' ? 'p2' : 'p1'
    endRound(winner)
  }

  const finishMatch = () => {
    setFinished(true)
    const finalScores = scoresRef.current
    const winner = finalScores.p1 === finalScores.p2 ? null : finalScores.p1 > finalScores.p2 ? 'p1' : 'p2'
    const durationMs = Date.now() - startedAt

    const result = finishGameSession({
      storageApi,
      gameId: 'dont-laugh',
      durationMs,
      patchEntry: (entry) => ({
        ...entry,
        played: entry.played + 1,
        wins: winner ? { ...entry.wins, [winner]: entry.wins[winner] + 1 } : entry.wins,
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

      <div className="mb-6 rounded-2xl border border-white/10 bg-card p-6 text-center">
        <p className="mb-3 text-xs font-bold uppercase tracking-wider text-accent">{secondsLeft}s</p>
        <AnimatePresence mode="wait">
          <motion.p
            key={event}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="text-balance text-base leading-relaxed text-zinc-150"
          >
            {event}
          </motion.p>
        </AnimatePresence>

        {roundResult && (
          <motion.p
            initial={{ opacity: 0, scale: 0.85 }}
            animate={{ opacity: 1, scale: 1 }}
            className="mt-4 font-display text-lg font-black text-accent"
          >
            {roundResult === 'draw' ? 'محدش ضحك — تعادل الجولة' : `${playerNames[roundResult]} 🏆`}
          </motion.p>
        )}
      </div>

      <div className="grid grid-cols-2 gap-3">
        <button
          onClick={() => handleLaughed('p1')}
          disabled={Boolean(roundResult) || finished}
          className="rounded-2xl border-2 border-white/10 bg-card2 py-6 text-center text-lg font-black text-white transition-colors active:border-red-400 disabled:opacity-40"
        >
          😂
          <span className="mt-1 block text-xs font-medium text-zinc-400">{playerNames.player1} — I LAUGHED</span>
        </button>
        <button
          onClick={() => handleLaughed('p2')}
          disabled={Boolean(roundResult) || finished}
          className="rounded-2xl border-2 border-white/10 bg-card2 py-6 text-center text-lg font-black text-white transition-colors active:border-red-400 disabled:opacity-40"
        >
          😂
          <span className="mt-1 block text-xs font-medium text-zinc-400">{playerNames.player2} — I LAUGHED</span>
        </button>
      </div>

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
