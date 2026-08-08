import { useCallback, useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import GameHeader from '../../components/games/GameHeader.jsx'
import PlayerPanel from '../../components/games/PlayerPanel.jsx'
import GameResult from '../../components/games/GameResult.jsx'
import { useStorage } from '../../hooks/useStorage.js'
import { randomInt, pickRandom } from '../../utils/random.js'
import { finishGameSession, XP_PER_WIN } from '../../utils/gameStats.js'
import sounds from '../../utils/sounds.js'

// Best of 3, sudden and decisive — the fastest, highest-tension duel in
// NoodTwist. No fake signals, no draw-out — one shot, whoever's faster
// wins the round. First to 2 wins takes the match.
const WINS_NEEDED = 2

// Light comedic forfeits for the loser. Kept clean/PG — no alcohol, no
// explicit content — just a bit sharper and more "grown-up" in tone than
// the rest of the app, per the request for a more intense game.
const FORFEITS = [
  'الخسران يقول "أنا أسطورة" بصوت عالي 3 مرات.',
  'الخسران يمشي زي البطة لحد الحيطة ويرجع.',
  'الخسران يقلد صوت جرس الباب لمدة 10 ثواني.',
  'الخسران يسيب الفايز يختارله اسم مستعار لبكرة.',
  'الخسران يعمل تسريحة شعر جديدة بإيده دلوقتي.',
  'الخسران لازم يتكلم بالفصحى لحد اللعبة الجاية.',
  'الخسران يقول جملة تهديد مضحكة زي فيلم أكشن رخيص.',
]

export default function QuickDraw({ playerNames, gameMeta }) {
  const storageApi = useStorage()

  const [round, setRound] = useState(1)
  const [phase, setPhase] = useState('countdown') // countdown | wait | draw | result
  const [countdown, setCountdown] = useState(3)
  const [scores, setScores] = useState({ p1: 0, p2: 0 })
  const [roundInfo, setRoundInfo] = useState(null)
  const [finished, setFinished] = useState(false)
  const [sessionResult, setSessionResult] = useState(null)
  const [forfeitLine] = useState(() => pickRandom(FORFEITS))
  const [startedAt] = useState(() => Date.now())

  const drawTimeRef = useRef(null)
  const resolvedRef = useRef(false)
  const timeoutsRef = useRef([])
  const matchOverRef = useRef(false)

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
    ;[2, 1, 0].forEach((n) => {
      t += 450
      const id = setTimeout(() => {
        if (n === 0) setPhase('wait')
        else setCountdown(n)
      }, t)
      timeoutsRef.current.push(id)
    })

    // Shorter, sharper hold than Reflex Battle — this game is meant to feel
    // faster and more nerve-wracking.
    t += randomInt(900, 2400)
    const drawId = setTimeout(() => {
      setPhase('draw')
      drawTimeRef.current = Date.now()
      sounds.go()
    }, t)
    timeoutsRef.current.push(drawId)
  }, [])

  useEffect(() => {
    if (matchOverRef.current) return
    startRound()
    return clearTimers
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [round])

  const handleDraw = (player) => {
    if (resolvedRef.current || finished) return

    if (phase !== 'draw') {
      // Drew too early — instant loss of the round.
      resolvedRef.current = true
      clearTimers()
      const winner = player === 'p1' ? 'p2' : 'p1'
      sounds.falseStart()
      setPhase('result')
      setRoundInfo({ winner, reactionMs: null, tooEarly: player })
      setScores((s) => ({ ...s, [winner]: s[winner] + 1 }))
      return
    }

    resolvedRef.current = true
    const reactionMs = Date.now() - drawTimeRef.current
    sounds.win()
    setPhase('result')
    setRoundInfo({ winner: player, reactionMs, tooEarly: null })
    setScores((s) => ({ ...s, [player]: s[player] + 1 }))
  }

  useEffect(() => {
    if (phase !== 'result') return undefined
    const id = setTimeout(() => {
      const someoneWon = scores.p1 >= WINS_NEEDED || scores.p2 >= WINS_NEEDED
      if (someoneWon) {
        matchOverRef.current = true
        finishMatch()
      } else {
        setRound((r) => r + 1)
      }
    }, 1400)
    return () => clearTimeout(id)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase])

  const finishMatch = () => {
    setFinished(true)
    const winner = scores.p1 >= WINS_NEEDED ? 'p1' : 'p2'
    const durationMs = Date.now() - startedAt

    const result = finishGameSession({
      storageApi,
      gameId: 'quick-draw',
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
    setScores({ p1: 0, p2: 0 })
    setRound(1)
    setFinished(false)
    setSessionResult(null)
    matchOverRef.current = false
  }

  const winnerName = sessionResult?.winner ? playerNames[sessionResult.winner] : null
  const loserKey = sessionResult?.winner === 'p1' ? 'p2' : 'p1'
  const loserName = sessionResult?.winner ? playerNames[loserKey] : null

  const centerLabel =
    phase === 'countdown' ? countdown : phase === 'wait' ? '✋ استنى...' : phase === 'draw' ? '🔫 DRAW!' : null

  return (
    <div className="mx-auto max-w-2xl px-5 pb-24 pt-8">
      <GameHeader
        title={gameMeta.title}
        icon={gameMeta.icon}
        right={
          <span className="rounded-full border border-red-500/30 bg-red-500/10 px-2 py-0.5 text-[10px] font-bold text-red-400">
            🔥 BO3
          </span>
        }
      />

      <div className="mb-6 flex items-center justify-center gap-6 text-center">
        <div>
          <p className="text-xs text-zinc-500">{playerNames.player1}</p>
          <p className="font-display text-3xl font-black text-accent">{scores.p1}</p>
        </div>
        <span className="text-xs text-zinc-600">أول واحد يوصل {WINS_NEEDED}</span>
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
            className={`font-display text-4xl font-black ${phase === 'draw' ? 'text-accent' : 'text-white'}`}
          >
            {phase === 'result'
              ? roundInfo?.tooEarly
                ? 'سحبت بدري! 🥴'
                : `${playerNames[roundInfo.winner]} 🏆 ${roundInfo.reactionMs}ms`
              : centerLabel}
          </motion.p>
        </AnimatePresence>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <PlayerPanel
          label={`${playerNames.player1} 🔫`}
          onAction={() => handleDraw('p1')}
          disabled={phase === 'result' || finished}
          tone={phase === 'draw' ? 'go' : 'wait'}
        />
        <PlayerPanel
          label={`🔫 ${playerNames.player2}`}
          onAction={() => handleDraw('p2')}
          disabled={phase === 'result' || finished}
          tone={phase === 'draw' ? 'go' : 'wait'}
        />
      </div>

      <p className="mt-6 text-center text-xs text-zinc-600">
        ماتسحبش قبل DRAW! — سحبة واحدة، اللي أسرع يكسب الجولة.
      </p>

      {finished && sessionResult && (
        <>
          <GameResult
            winnerName={winnerName}
            scoreLine={`${playerNames.player1} ${scores.p1} — ${scores.p2} ${playerNames.player2}`}
            xpEarned={XP_PER_WIN}
            newAchievements={sessionResult.newAchievements}
            onPlayAgain={handlePlayAgain}
          />
          {loserName && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="fixed inset-x-0 bottom-6 z-[60] mx-auto w-[calc(100%-2rem)] max-w-sm rounded-xl border border-red-500/30 bg-card/95 px-4 py-3 text-center text-xs text-zinc-300 backdrop-blur-sm"
            >
              <span className="font-bold text-red-400">عقاب {loserName}: </span>
              {forfeitLine}
            </motion.div>
          )}
        </>
      )}
    </div>
  )
}
