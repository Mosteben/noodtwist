import { useCallback, useEffect, useRef, useState } from 'react'
import GameHeader from '../../components/games/GameHeader.jsx'
import GameResult from '../../components/games/GameResult.jsx'
import { useStorage } from '../../hooks/useStorage.js'
import { finishGameSession, XP_PER_WIN } from '../../utils/gameStats.js'
import sounds from '../../utils/sounds.js'

// Two-player Tron-style snake. No food, no growing-by-eating — every
// tick each snake permanently extends its trail. First snake to hit a
// wall, its own trail, or the opponent's trail is out. A simultaneous
// head-on crash (or the snakes swapping places in one tick) is a tie
// and the round replays. Speed ramps up over time to build pressure.
const GRID_W = 16
const GRID_H = 16
const CELL = 20 // px, canvas is GRID_W*CELL x GRID_H*CELL
const START_TICK_MS = 160
const MIN_TICK_MS = 80
const TICK_RAMP_MS = 3 // shaved off each tick

const DIRS = {
  up: { x: 0, y: -1 },
  down: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 },
}

const isOpposite = (a, b) => a.x === -b.x && a.y === -b.y
const cellKey = (x, y) => `${x},${y}`

export default function SnakeDuel({ playerNames, gameMeta }) {
  const storageApi = useStorage()

  const [phase, setPhase] = useState('countdown') // countdown | playing | result
  const [countdown, setCountdown] = useState(3)
  const [finished, setFinished] = useState(false)
  const [sessionResult, setSessionResult] = useState(null)
  const [roundInfo, setRoundInfo] = useState(null)
  const [startedAt] = useState(() => Date.now())

  const canvasRef = useRef(null)
  const tickTimerRef = useRef(null)
  const countdownTimersRef = useRef([])
  const resolvedRef = useRef(false)

  const stateRef = useRef(null) // mutable game state, avoids re-render per tick
  const dirRef = useRef({ p1: DIRS.right, p2: DIRS.left })
  const nextDirRef = useRef({ p1: DIRS.right, p2: DIRS.left })

  const clearTimers = () => {
    countdownTimersRef.current.forEach((id) => clearTimeout(id))
    countdownTimersRef.current = []
    if (tickTimerRef.current) {
      clearTimeout(tickTimerRef.current)
      tickTimerRef.current = null
    }
  }

  const draw = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    const { trailP1, trailP2, snake1, snake2 } = stateRef.current

    ctx.fillStyle = '#0b0b12'
    ctx.fillRect(0, 0, canvas.width, canvas.height)

    ctx.strokeStyle = 'rgba(255,255,255,0.05)'
    for (let x = 0; x <= GRID_W; x++) {
      ctx.beginPath()
      ctx.moveTo(x * CELL, 0)
      ctx.lineTo(x * CELL, GRID_H * CELL)
      ctx.stroke()
    }
    for (let y = 0; y <= GRID_H; y++) {
      ctx.beginPath()
      ctx.moveTo(0, y * CELL)
      ctx.lineTo(GRID_W * CELL, y * CELL)
      ctx.stroke()
    }

    const paintTrail = (cells, color) => {
      ctx.fillStyle = color
      cells.forEach(([x, y]) => ctx.fillRect(x * CELL + 1, y * CELL + 1, CELL - 2, CELL - 2))
    }
    paintTrail([...trailP1].map((k) => k.split(',').map(Number)), 'rgba(250,204,21,0.55)')
    paintTrail([...trailP2].map((k) => k.split(',').map(Number)), 'rgba(56,189,248,0.55)')

    const paintHead = (head, color) => {
      if (!head) return
      ctx.fillStyle = color
      ctx.fillRect(head.x * CELL + 1, head.y * CELL + 1, CELL - 2, CELL - 2)
    }
    paintHead(snake1.at(-1), '#FACC15')
    paintHead(snake2.at(-1), '#38BDF8')
  }, [])

  const setupRound = useCallback(() => {
    const head1 = { x: 2, y: Math.floor(GRID_H / 2) }
    const head2 = { x: GRID_W - 3, y: Math.floor(GRID_H / 2) }
    dirRef.current = { p1: DIRS.right, p2: DIRS.left }
    nextDirRef.current = { p1: DIRS.right, p2: DIRS.left }
    stateRef.current = {
      snake1: [head1],
      snake2: [head2],
      trailP1: new Set([cellKey(head1.x, head1.y)]),
      trailP2: new Set([cellKey(head2.x, head2.y)]),
      tickMs: START_TICK_MS,
    }
    draw()
  }, [draw])

  const runTick = useCallback(() => {
    const s = stateRef.current
    dirRef.current.p1 = nextDirRef.current.p1
    dirRef.current.p2 = nextDirRef.current.p2

    const h1 = s.snake1.at(-1)
    const h2 = s.snake2.at(-1)
    const n1 = { x: h1.x + dirRef.current.p1.x, y: h1.y + dirRef.current.p1.y }
    const n2 = { x: h2.x + dirRef.current.p2.x, y: h2.y + dirRef.current.p2.y }

    const outOfBounds = (p) => p.x < 0 || p.y < 0 || p.x >= GRID_W || p.y >= GRID_H
    const dead1 =
      outOfBounds(n1) || s.trailP1.has(cellKey(n1.x, n1.y)) || s.trailP2.has(cellKey(n1.x, n1.y))
    const dead2 =
      outOfBounds(n2) || s.trailP2.has(cellKey(n2.x, n2.y)) || s.trailP1.has(cellKey(n2.x, n2.y))
    const headOn = n1.x === n2.x && n1.y === n2.y
    const swapped = n1.x === h2.x && n1.y === h2.y && n2.x === h1.x && n2.y === h1.y

    if (dead1 || dead2 || headOn || swapped) {
      resolvedRef.current = true
      clearTimers()
      setPhase('result')
      if (headOn || swapped || (dead1 && dead2)) {
        sounds.lose()
        setRoundInfo({ winner: null, tie: true })
        finishMatch(null)
      } else if (dead1) {
        sounds.win()
        setRoundInfo({ winner: 'p2', tie: false })
        finishMatch('p2')
      } else {
        sounds.win()
        setRoundInfo({ winner: 'p1', tie: false })
        finishMatch('p1')
      }
      return
    }

    s.snake1 = [...s.snake1, n1]
    s.snake2 = [...s.snake2, n2]
    s.trailP1.add(cellKey(n1.x, n1.y))
    s.trailP2.add(cellKey(n2.x, n2.y))
    draw()

    s.tickMs = Math.max(MIN_TICK_MS, s.tickMs - TICK_RAMP_MS)
    tickTimerRef.current = setTimeout(runTick, s.tickMs)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [draw])

  const startMatch = useCallback(() => {
    clearTimers()
    resolvedRef.current = false
    setRoundInfo(null)
    setCountdown(3)
    setPhase('countdown')
    setupRound()

    let t = 0
    ;[2, 1, 0].forEach((n) => {
      t += 500
      const id = setTimeout(() => {
        if (n === 0) {
          setPhase('playing')
          sounds.go()
          tickTimerRef.current = setTimeout(runTick, stateRef.current.tickMs)
        } else {
          setCountdown(n)
        }
      }, t)
      countdownTimersRef.current.push(id)
    })
  }, [runTick, setupRound])

  useEffect(() => {
    startMatch()
    return clearTimers
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    const handleKey = (e) => {
      if (phase !== 'playing') return
      const map = {
        w: ['p1', 'up'], s: ['p1', 'down'], a: ['p1', 'left'], d: ['p1', 'right'],
        ArrowUp: ['p2', 'up'], ArrowDown: ['p2', 'down'], ArrowLeft: ['p2', 'left'], ArrowRight: ['p2', 'right'],
      }
      const hit = map[e.key]
      if (!hit) return
      e.preventDefault()
      queueDir(hit[0], hit[1])
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [phase])

  const queueDir = (player, dirName) => {
    const next = DIRS[dirName]
    if (isOpposite(next, dirRef.current[player])) return // no instant 180s
    nextDirRef.current[player] = next
  }

  const finishMatch = (winner) => {
    setFinished(true)
    const durationMs = Date.now() - startedAt
    const result = finishGameSession({
      storageApi,
      gameId: 'snake-duel',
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
    setFinished(false)
    setSessionResult(null)
    startMatch()
  }

  const winnerName = sessionResult?.winner ? playerNames[sessionResult.winner] : null

  const DPad = ({ player }) => (
    <div className="grid w-24 grid-cols-3 grid-rows-3 gap-1">
      <div />
      <button className="rounded-lg bg-white/10 py-2 active:bg-white/20" onClick={() => queueDir(player, 'up')}>▲</button>
      <div />
      <button className="rounded-lg bg-white/10 py-2 active:bg-white/20" onClick={() => queueDir(player, 'left')}>◀</button>
      <div />
      <button className="rounded-lg bg-white/10 py-2 active:bg-white/20" onClick={() => queueDir(player, 'right')}>▶</button>
      <div />
      <button className="rounded-lg bg-white/10 py-2 active:bg-white/20" onClick={() => queueDir(player, 'down')}>▼</button>
      <div />
    </div>
  )

  return (
    <div className="mx-auto max-w-2xl px-5 pb-24 pt-8">
      <GameHeader
        title={gameMeta.title}
        icon={gameMeta.icon}
        right={
          <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-bold text-emerald-400">
            🐍 مفيش أكل، بس فخ
          </span>
        }
      />

      <div className="mb-4 flex justify-center">
        {phase === 'countdown' ? (
          <div className="flex h-28 items-center justify-center font-display text-4xl font-black text-white">
            {countdown || 'يلا!'}
          </div>
        ) : (
          <canvas
            ref={canvasRef}
            width={GRID_W * CELL}
            height={GRID_H * CELL}
            className="rounded-2xl border-2 border-white/10"
            style={{ width: '100%', maxWidth: 340, aspectRatio: '1 / 1' }}
          />
        )}
      </div>

      <div className="mb-4 flex items-center justify-between px-2 text-xs text-zinc-500">
        <span>🟡 {playerNames.player1} — WASD</span>
        <span>🔵 {playerNames.player2} — الأسهم</span>
      </div>

      <div className="flex items-center justify-between px-2 sm:hidden">
        <DPad player="p1" />
        <DPad player="p2" />
      </div>

      {finished && sessionResult && (
        <GameResult
          winnerName={winnerName}
          isTie={!sessionResult.winner}
          scoreLine={sessionResult.winner ? `${winnerName} كسب المبارزة` : 'الاتنين خبطوا في نفس اللحظة'}
          xpEarned={sessionResult.winner ? XP_PER_WIN : 0}
          newAchievements={sessionResult.newAchievements}
          onPlayAgain={handlePlayAgain}
        />
      )}
    </div>
  )
}
