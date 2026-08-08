import { useCallback, useEffect, useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import GameHeader from '../../components/games/GameHeader.jsx'
import GameResult from '../../components/games/GameResult.jsx'
import { useStorage } from '../../hooks/useStorage.js'
import { finishGameSession, XP_PER_WIN } from '../../utils/gameStats.js'
import sounds from '../../utils/sounds.js'
import { generatePuzzle, isBoardComplete } from './sudokuGenerator.js'

// Single-player Sudoku. No opponent, no timer pressure by default — this
// is the "calm down" corner of NoodTwist. Three difficulties, a live
// mistake counter (3 mistakes = restart the same puzzle), and a solve
// timer used for the best-time stat / leaderboard-of-one.
const MAX_MISTAKES = 3

const DIFFICULTIES = [
  { id: 'easy', label: 'سهل', sublabel: '42 خانة معبّية' },
  { id: 'medium', label: 'متوسط', sublabel: '33 خانة معبّية' },
  { id: 'hard', label: 'صعب', sublabel: '26 خانة معبّية' },
]

function formatTime(ms) {
  const totalSec = Math.floor(ms / 1000)
  const m = Math.floor(totalSec / 60)
  const s = totalSec % 60
  return `${m}:${s.toString().padStart(2, '0')}`
}

export default function Sudoku({ playerNames, gameMeta }) {
  const storageApi = useStorage()

  const [phase, setPhase] = useState('difficulty') // difficulty | generating | playing | won | lost
  const [difficulty, setDifficulty] = useState(null)
  const [puzzle, setPuzzle] = useState(null)
  const [solution, setSolution] = useState(null)
  const [userGrid, setUserGrid] = useState(null)
  const [fixedMask, setFixedMask] = useState(null)
  const [selected, setSelected] = useState(null) // [row, col]
  const [mistakes, setMistakes] = useState(0)
  const [flashCell, setFlashCell] = useState(null) // last wrong cell, briefly highlighted red
  const [startedAt, setStartedAt] = useState(null)
  const [elapsedMs, setElapsedMs] = useState(0)
  const [sessionResult, setSessionResult] = useState(null)

  const startPuzzle = useCallback((diffId) => {
    setDifficulty(diffId)
    setPhase('generating')
    // Generation is synchronous but can take a beat on 'hard' — defer one
    // tick so the "جاري التجهيز" screen actually paints first.
    setTimeout(() => {
      const { puzzle: p, solution: sol } = generatePuzzle(diffId)
      setPuzzle(p)
      setSolution(sol)
      setUserGrid(p.map((row) => [...row]))
      setFixedMask(p.map((row) => row.map((v) => v !== 0)))
      setSelected(null)
      setMistakes(0)
      setFlashCell(null)
      setSessionResult(null)
      setStartedAt(Date.now())
      setElapsedMs(0)
      setPhase('playing')
    }, 30)
  }, [])

  useEffect(() => {
    if (phase !== 'playing' || !startedAt) return
    const id = setInterval(() => setElapsedMs(Date.now() - startedAt), 1000)
    return () => clearInterval(id)
  }, [phase, startedAt])

  const conflicts = useMemo(() => {
    if (!userGrid) return new Set()
    const bad = new Set()
    const check = (cells) => {
      const seen = new Map()
      cells.forEach(([r, c]) => {
        const v = userGrid[r][c]
        if (!v) return
        const key = `${r},${c}`
        if (seen.has(v)) {
          bad.add(key)
          bad.add(seen.get(v))
        } else {
          seen.set(v, key)
        }
      })
    }
    for (let r = 0; r < 9; r++) check(Array.from({ length: 9 }, (_, c) => [r, c])) // rows
    for (let c = 0; c < 9; c++) check(Array.from({ length: 9 }, (_, r) => [r, c])) // cols
    for (let br = 0; br < 9; br += 3) {
      for (let bc = 0; bc < 9; bc += 3) {
        const cells = []
        for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) cells.push([br + r, bc + c])
        check(cells)
      }
    }
    return bad
  }, [userGrid])

  const finishPuzzle = useCallback((won) => {
    const durationMs = Date.now() - startedAt
    sounds[won ? 'win' : 'lose']()
    setPhase(won ? 'won' : 'lost')

    const result = finishGameSession({
      storageApi,
      gameId: 'sudoku',
      durationMs,
      patchEntry: (entry) => {
        const byDiff = entry.byDifficulty || { easy: statsShell(), medium: statsShell(), hard: statsShell() }
        const cur = byDiff[difficulty] || statsShell()
        const nextCur = won
          ? {
              completed: cur.completed + 1,
              bestTimeMs: cur.bestTimeMs === null ? durationMs : Math.min(cur.bestTimeMs, durationMs),
            }
          : cur
        return {
          ...entry,
          played: entry.played + 1,
          byDifficulty: { ...byDiff, [difficulty]: nextCur },
        }
      },
    })
    setSessionResult({ won, durationMs, ...result })
  }, [difficulty, startedAt, storageApi])

  const handlePlace = (num) => {
    if (!selected || phase !== 'playing') return
    const [row, col] = selected
    if (fixedMask[row][col]) return

    const next = userGrid.map((r) => [...r])
    next[row][col] = num
    setUserGrid(next)

    if (num !== 0 && num !== solution[row][col]) {
      sounds.falseStart ? sounds.falseStart() : sounds.lose()
      setFlashCell(`${row},${col}`)
      setTimeout(() => setFlashCell(null), 300)
      const nextMistakes = mistakes + 1
      setMistakes(nextMistakes)
      if (nextMistakes >= MAX_MISTAKES) {
        setTimeout(() => finishPuzzle(false), 350)
        return
      }
    } else {
      sounds.tick ? sounds.tick() : null
    }

    if (isBoardComplete(next, solution)) {
      setTimeout(() => finishPuzzle(true), 150)
    }
  }

  const handlePlayAgain = () => {
    setPhase('difficulty')
  }

  return (
    <div className="mx-auto max-w-lg px-5 pb-24 pt-8">
      <GameHeader
        title={gameMeta.title}
        icon={gameMeta.icon}
        right={
          phase === 'playing' ? (
            <span className="rounded-full border border-white/10 bg-card2 px-2 py-0.5 text-[11px] font-bold text-zinc-300">
              ⏱️ {formatTime(elapsedMs)}
            </span>
          ) : null
        }
      />

      {phase === 'difficulty' && (
        <div className="space-y-3">
          <p className="mb-4 text-center text-sm text-zinc-400">اختار مستوى الصعوبة</p>
          {DIFFICULTIES.map((d) => (
            <motion.button
              key={d.id}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => startPuzzle(d.id)}
              onMouseEnter={() => sounds.hover()}
              className="flex w-full items-center justify-between rounded-2xl border border-white/10 bg-card px-5 py-4 text-right transition-colors hover:border-accent/40"
            >
              <span className="text-xs text-zinc-500">{d.sublabel}</span>
              <span className="font-display text-lg font-bold text-white">{d.label}</span>
            </motion.button>
          ))}
        </div>
      )}

      {phase === 'generating' && (
        <div className="flex h-64 items-center justify-center text-zinc-400">جاري تجهيز اللغز...</div>
      )}

      {(phase === 'playing' || phase === 'won' || phase === 'lost') && userGrid && (
        <>
          <div className="mb-3 flex items-center justify-between px-1 text-xs text-zinc-500">
            <span>غلطات: {mistakes}/{MAX_MISTAKES}</span>
            <span>{DIFFICULTIES.find((d) => d.id === difficulty)?.label}</span>
          </div>

          <div className="mx-auto mb-4 grid aspect-square w-full max-w-sm grid-cols-9 overflow-hidden rounded-xl border-2 border-white/20 bg-card2">
            {userGrid.map((row, r) =>
              row.map((val, c) => {
                const key = `${r},${c}`
                const isFixed = fixedMask[r][c]
                const isSelected = selected && selected[0] === r && selected[1] === c
                const isConflict = conflicts.has(key)
                const isFlash = flashCell === key
                const sameRowCol = selected && (selected[0] === r || selected[1] === c)
                return (
                  <button
                    key={key}
                    disabled={isFixed || phase !== 'playing'}
                    onClick={() => setSelected([r, c])}
                    className={[
                      'flex items-center justify-center font-display text-base font-bold transition-colors',
                      (c + 1) % 3 === 0 && c !== 8 ? 'border-r-2 border-r-white/20' : 'border-r border-r-white/5',
                      (r + 1) % 3 === 0 && r !== 8 ? 'border-b-2 border-b-white/20' : 'border-b border-b-white/5',
                      isFlash
                        ? 'bg-red-500/40 text-white'
                        : isConflict
                          ? 'bg-red-500/15 text-red-400'
                          : isSelected
                            ? 'bg-accent/25 text-white'
                            : sameRowCol
                              ? 'bg-white/5 text-zinc-200'
                              : 'bg-transparent text-zinc-200',
                      isFixed ? 'text-white' : 'text-accent',
                    ].join(' ')}
                  >
                    {val !== 0 ? val : ''}
                  </button>
                )
              })
            )}
          </div>

          <div className="grid grid-cols-5 gap-2">
            {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
              <button
                key={n}
                disabled={phase !== 'playing'}
                onClick={() => handlePlace(n)}
                className="rounded-xl border border-white/10 bg-card py-3 font-display text-lg font-bold text-white transition-colors hover:border-accent/50 disabled:opacity-40"
              >
                {n}
              </button>
            ))}
            <button
              disabled={phase !== 'playing'}
              onClick={() => handlePlace(0)}
              className="rounded-xl border border-white/10 bg-card py-3 text-sm font-bold text-zinc-400 transition-colors hover:border-accent/50 disabled:opacity-40"
            >
              مسح
            </button>
          </div>
        </>
      )}

      {(phase === 'won' || phase === 'lost') && sessionResult && (
        <GameResult
          winnerName={phase === 'won' ? (playerNames?.player1 || 'إنت') : null}
          isTie={phase === 'lost'}
          scoreLine={
            phase === 'won'
              ? `خلّصت اللغز في ${formatTime(sessionResult.durationMs)}`
              : `وصلت لـ ${MAX_MISTAKES} غلطات — جرب تاني`
          }
          xpEarned={phase === 'won' ? XP_PER_WIN : 0}
          newAchievements={sessionResult.newAchievements}
          onPlayAgain={handlePlayAgain}
        />
      )}
    </div>
  )
}

function statsShell() {
  return { completed: 0, bestTimeMs: null }
}
