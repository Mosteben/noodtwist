import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import GameHeader from '../../components/games/GameHeader.jsx'
import GameResult from '../../components/games/GameResult.jsx'
import { useStorage } from '../../hooks/useStorage.js'
import { finishGameSession, XP_PER_WIN } from '../../utils/gameStats.js'
import sounds from '../../utils/sounds.js'
import {
  CANVAS_W,
  CANVAS_H,
  GROUND_Y,
  GRAVITY,
  JUMP_VELOCITY,
  MOVE_SPEED,
  LEVEL_WIDTH,
  groundSegments,
  floatingPlatforms,
  coins as coinDefs,
  enemies as enemyDefs,
  goal,
  PLAYER_START,
  PLAYER_W,
  PLAYER_H,
  ENEMY_W,
  ENEMY_H,
} from './level.js'

// Original side-scrolling platformer (own level design, own simple shapes
// — deliberately not reproducing any licensed character or art). One
// life bar of 3 hearts, coins to collect, patrol enemies to stomp or
// avoid, a flag at the end. Runs entirely on <canvas> + rAF, no libs.
const START_LIVES = 3
const ALL_PLATFORMS = () => [
  ...groundSegments.map((s) => ({ x: s.x, y: GROUND_Y, w: s.w, h: CANVAS_H - GROUND_Y })),
  ...floatingPlatforms,
]

function rectsOverlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y
}

export default function PixelDash({ gameMeta }) {
  const storageApi = useStorage()
  const canvasRef = useRef(null)
  const rafRef = useRef(null)
  const keysRef = useRef({ left: false, right: false, jump: false })
  const worldRef = useRef(null)
  const startedAtRef = useRef(null)

  const [phase, setPhase] = useState('intro') // intro | playing | won | lost
  const [coinsCollected, setCoinsCollected] = useState(0)
  const [lives, setLives] = useState(START_LIVES)
  const [sessionResult, setSessionResult] = useState(null)

  const platforms = useMemo(() => ALL_PLATFORMS(), [])

  const resetWorld = useCallback(() => {
    worldRef.current = {
      player: { x: PLAYER_START.x, y: PLAYER_START.y, vx: 0, vy: 0, onGround: false, facing: 1 },
      coins: coinDefs.map((c) => ({ ...c, taken: false })),
      enemies: enemyDefs.map((e) => ({
        x: e.x0,
        y: e.y,
        dir: 1,
        x0: e.x0,
        range: e.range,
        speed: e.speed,
        alive: true,
      })),
      camX: 0,
      won: false,
    }
  }, [])

  const startRun = () => {
    resetWorld()
    setCoinsCollected(0)
    setLives(START_LIVES)
    setSessionResult(null)
    startedAtRef.current = Date.now()
    setPhase('playing')
    sounds.go()
  }

  // --- input handling -----------------------------------------------
  useEffect(() => {
    const down = (e) => {
      if (['ArrowLeft', 'a', 'A'].includes(e.key)) keysRef.current.left = true
      if (['ArrowRight', 'd', 'D'].includes(e.key)) keysRef.current.right = true
      if (['ArrowUp', 'w', 'W', ' '].includes(e.key)) {
        e.preventDefault()
        keysRef.current.jump = true
      }
    }
    const up = (e) => {
      if (['ArrowLeft', 'a', 'A'].includes(e.key)) keysRef.current.left = false
      if (['ArrowRight', 'd', 'D'].includes(e.key)) keysRef.current.right = false
      if (['ArrowUp', 'w', 'W', ' '].includes(e.key)) keysRef.current.jump = false
    }
    window.addEventListener('keydown', down)
    window.addEventListener('keyup', up)
    return () => {
      window.removeEventListener('keydown', down)
      window.removeEventListener('keyup', up)
    }
  }, [])

  const finishRun = useCallback(
    (won) => {
      const durationMs = Date.now() - startedAtRef.current
      sounds[won ? 'win' : 'lose']()
      setPhase(won ? 'won' : 'lost')

      const world = worldRef.current
      const collected = world.coins.filter((c) => c.taken).length
      const allCoins = collected === coinDefs.length
      const score = collected * 10 + lives * 50

      const result = finishGameSession({
        storageApi,
        gameId: 'pixel-dash',
        durationMs,
        patchEntry: (entry) => ({
          ...entry,
          played: entry.played + 1,
          completed: won ? entry.completed + 1 : entry.completed,
          bestScore: won ? Math.max(entry.bestScore || 0, score) : entry.bestScore,
          allCoinsRuns: won && allCoins ? (entry.allCoinsRuns || 0) + 1 : entry.allCoinsRuns || 0,
        }),
      })
      setSessionResult({ won, score, collected, ...result })
    },
    [lives, storageApi]
  )

  // --- main loop -------------------------------------------------------
  useEffect(() => {
    if (phase !== 'playing') return
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')

    const step = () => {
      const world = worldRef.current
      if (!world || world.won) return
      const p = world.player
      const keys = keysRef.current

      // horizontal movement
      p.vx = 0
      if (keys.left) {
        p.vx = -MOVE_SPEED
        p.facing = -1
      }
      if (keys.right) {
        p.vx = MOVE_SPEED
        p.facing = 1
      }

      if (keys.jump && p.onGround) {
        p.vy = JUMP_VELOCITY
        p.onGround = false
        sounds.tick?.()
      }

      p.vy += GRAVITY

      // move + resolve X
      p.x += p.vx
      p.x = Math.max(0, Math.min(p.x, LEVEL_WIDTH - PLAYER_W))
      for (const plat of platforms) {
        const box = { x: p.x, y: p.y, w: PLAYER_W, h: PLAYER_H }
        if (rectsOverlap(box, plat)) {
          if (p.vx > 0) p.x = plat.x - PLAYER_W
          else if (p.vx < 0) p.x = plat.x + plat.w
        }
      }

      // move + resolve Y
      p.y += p.vy
      p.onGround = false
      for (const plat of platforms) {
        const box = { x: p.x, y: p.y, w: PLAYER_W, h: PLAYER_H }
        if (rectsOverlap(box, plat)) {
          if (p.vy > 0) {
            p.y = plat.y - PLAYER_H
            p.vy = 0
            p.onGround = true
          } else if (p.vy < 0) {
            p.y = plat.y + plat.h
            p.vy = 0
          }
        }
      }

      // fell into a pit
      if (p.y > CANVAS_H + 100) {
        setLives((prev) => {
          const next = prev - 1
          if (next <= 0) {
            setTimeout(() => finishRun(false), 10)
          } else {
            p.x = PLAYER_START.x
            p.y = PLAYER_START.y
            p.vx = 0
            p.vy = 0
          }
          return next
        })
      }

      // enemies patrol
      world.enemies.forEach((en) => {
        if (!en.alive) return
        en.x += en.dir * en.speed
        if (en.x < en.x0 - en.range / 2 || en.x > en.x0 + en.range / 2) en.dir *= -1

        const enBox = { x: en.x, y: en.y, w: ENEMY_W, h: ENEMY_H }
        const pBox = { x: p.x, y: p.y, w: PLAYER_W, h: PLAYER_H }
        if (rectsOverlap(pBox, enBox)) {
          const stomping = p.vy > 0 && p.y + PLAYER_H - en.y < 16
          if (stomping) {
            en.alive = false
            p.vy = JUMP_VELOCITY * 0.6
            sounds.combo?.()
          } else {
            setLives((prev) => {
              const next = prev - 1
              p.x = Math.max(0, en.x - 60)
              p.vx = 0
              p.vy = JUMP_VELOCITY * 0.5
              if (next <= 0) setTimeout(() => finishRun(false), 10)
              return next
            })
          }
        }
      })

      // coins
      world.coins.forEach((c) => {
        if (c.taken) return
        const cBox = { x: c.x - 10, y: c.y - 10, w: 20, h: 20 }
        const pBox = { x: p.x, y: p.y, w: PLAYER_W, h: PLAYER_H }
        if (rectsOverlap(pBox, cBox)) {
          c.taken = true
          setCoinsCollected((n) => n + 1)
          sounds.tick?.()
        }
      })

      // goal
      const pBox = { x: p.x, y: p.y, w: PLAYER_W, h: PLAYER_H }
      if (rectsOverlap(pBox, goal)) {
        world.won = true
        finishRun(true)
      }

      // camera
      world.camX = Math.max(0, Math.min(p.x - CANVAS_W / 3, LEVEL_WIDTH - CANVAS_W))

      // --- render ---
      ctx.fillStyle = '#0e1024'
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H)
      ctx.save()
      ctx.translate(-world.camX, 0)

      ctx.fillStyle = '#3f2f6b'
      for (const plat of platforms) ctx.fillRect(plat.x, plat.y, plat.w, plat.h)

      ctx.fillStyle = '#FACC15'
      world.coins.forEach((c) => {
        if (c.taken) return
        ctx.beginPath()
        ctx.arc(c.x, c.y, 9, 0, Math.PI * 2)
        ctx.fill()
      })

      ctx.fillStyle = '#EF4444'
      world.enemies.forEach((en) => {
        if (!en.alive) return
        ctx.fillRect(en.x, en.y, ENEMY_W, ENEMY_H)
      })

      ctx.fillStyle = '#34D399'
      ctx.fillRect(goal.x, goal.y, goal.w, goal.h)
      ctx.fillStyle = '#A7F3D0'
      ctx.fillRect(goal.x, goal.y, goal.w, 10)

      ctx.fillStyle = '#38BDF8'
      ctx.fillRect(p.x, p.y, PLAYER_W, PLAYER_H)
      ctx.fillStyle = '#0e1024'
      const eyeX = p.facing > 0 ? p.x + PLAYER_W - 9 : p.x + 4
      ctx.fillRect(eyeX, p.y + 8, 5, 5)

      ctx.restore()

      rafRef.current = requestAnimationFrame(step)
    }

    rafRef.current = requestAnimationFrame(step)
    return () => cancelAnimationFrame(rafRef.current)
  }, [phase, platforms, finishRun])

  const setKey = (key, val) => {
    keysRef.current[key] = val
  }

  const handlePlayAgain = () => setPhase('intro')

  return (
    <div className="mx-auto max-w-3xl px-5 pb-24 pt-8">
      <GameHeader
        title={gameMeta.title}
        icon={gameMeta.icon}
        right={
          phase === 'playing' ? (
            <span className="rounded-full border border-white/10 bg-card2 px-2 py-0.5 text-[11px] font-bold text-zinc-300">
              🪙 {coinsCollected}/{coinDefs.length} &nbsp; ❤️ {lives}
            </span>
          ) : null
        }
      />

      {phase === 'intro' && (
        <div className="flex flex-col items-center gap-5 py-10 text-center">
          <p className="max-w-sm text-sm text-zinc-400">
            اوصل لآخر المرحلة، اجمع العملات، ودوس على الأعداء من فوق عشان تخلّصهم. 3 قلوب بس — اوعى تقع في حفرة.
          </p>
          <button
            onClick={startRun}
            onMouseEnter={() => sounds.hover()}
            className="rounded-full bg-accent px-8 py-4 font-display text-lg font-black text-bg shadow-glow"
          >
            ابدأ
          </button>
        </div>
      )}

      {(phase === 'playing' || phase === 'won' || phase === 'lost') && (
        <>
          <canvas
            ref={canvasRef}
            width={CANVAS_W}
            height={CANVAS_H}
            className="mx-auto block w-full rounded-2xl border-2 border-white/10"
            style={{ maxWidth: CANVAS_W, aspectRatio: `${CANVAS_W} / ${CANVAS_H}` }}
          />

          <div className="mt-4 flex items-center justify-between px-2 sm:hidden">
            <div className="flex gap-2">
              <button
                className="h-14 w-14 rounded-xl bg-white/10 text-xl active:bg-white/20"
                onPointerDown={() => setKey('left', true)}
                onPointerUp={() => setKey('left', false)}
                onPointerLeave={() => setKey('left', false)}
              >
                ◀
              </button>
              <button
                className="h-14 w-14 rounded-xl bg-white/10 text-xl active:bg-white/20"
                onPointerDown={() => setKey('right', true)}
                onPointerUp={() => setKey('right', false)}
                onPointerLeave={() => setKey('right', false)}
              >
                ▶
              </button>
            </div>
            <button
              className="h-14 w-20 rounded-xl bg-accent/80 text-sm font-bold text-bg active:bg-accent"
              onPointerDown={() => setKey('jump', true)}
              onPointerUp={() => setKey('jump', false)}
              onPointerLeave={() => setKey('jump', false)}
            >
              نط
            </button>
          </div>

          <p className="mt-3 hidden text-center text-xs text-zinc-600 sm:block">
            الأسهم أو A/D للحركة — Space أو W للنط
          </p>
        </>
      )}

      {(phase === 'won' || phase === 'lost') && sessionResult && (
        <GameResult
          winnerName={phase === 'won' ? 'إنت' : null}
          isTie={phase === 'lost'}
          scoreLine={
            phase === 'won'
              ? `جمعت ${sessionResult.collected}/${coinDefs.length} عملة — سكور ${sessionResult.score}`
              : `خلصت القلوب — جمعت ${sessionResult.collected} عملة قبل ما تقع`
          }
          xpEarned={phase === 'won' ? XP_PER_WIN : 0}
          newAchievements={sessionResult.newAchievements}
          onPlayAgain={handlePlayAgain}
        />
      )}
    </div>
  )
}
