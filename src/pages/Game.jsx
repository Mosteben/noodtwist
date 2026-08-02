import { useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { HiOutlineArrowRight } from 'react-icons/hi'
import { useGame } from '../hooks/useGame.js'
import { arcs } from '../data/index.js'
import { useTimer } from '../hooks/useTimer.js'
import SceneCard from '../components/SceneCard.jsx'
import EndingModal from '../components/EndingModal.jsx'
import ProgressBar from '../components/ProgressBar.jsx'
import Loader from '../components/Loader.jsx'
import sounds from '../utils/sounds.js'

export default function Game() {
  const { arcId } = useParams()
  const navigate = useNavigate()
  const arc = arcs[arcId]

  const game = useGame(arcId)

  const { remaining } = useTimer({
    seconds: game.timerSeconds,
    resetKey: game.scene?.id,
    paused: Boolean(game.ending),
    onExpire: game.handleTimeout,
    onTick: (r) => {
      if (r <= 3 && r > 0) sounds.tick()
    },
  })

  useEffect(() => {
    if (!arc) return
    document.title = `${arc.title} — NOoD Twist`
  }, [arc])

  // Keyboard shortcuts: 1/2/3 pick a choice, R restarts after an ending.
  useEffect(() => {
    function onKey(e) {
      if (game.ending) {
        if (e.key.toLowerCase() === 'r') game.restart()
        return
      }
      const idx = Number(e.key) - 1
      if (idx >= 0 && idx < game.visibleChoices.length) {
        game.choose(game.visibleChoices[idx])
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [game])

  if (!arc) {
    return (
      <div className="mx-auto max-w-lg px-5 py-24 text-center">
        <h1 className="mb-3 font-display text-2xl font-bold text-white">مفيش قصة بالاسم ده</h1>
        <p className="mb-6 text-zinc-400">جرب ترجع للرئيسية وتختار قصة تانية.</p>
        <Link to="/" className="text-accent underline">
          الرئيسية
        </Link>
      </div>
    )
  }

  if (!game.scene) return <Loader label="بنجهزلك القصة..." />

  const sceneIndex = game.history.length + 1
  const approxTotalScenes = 8

  return (
    <div className="mx-auto max-w-2xl px-5 pb-24 pt-8">
      <div className="mb-6 flex items-center justify-between">
        <button
          onClick={() => navigate('/')}
          className="flex items-center gap-1.5 text-sm text-zinc-500 transition-colors hover:text-accent"
        >
          <HiOutlineArrowRight />
          رجوع
        </button>
        <span className="flex items-center gap-2 text-sm text-zinc-400">
          <span className="text-lg">{arc.icon}</span>
          {arc.title}
        </span>
      </div>

      <div className="mb-8">
        <ProgressBar
          value={Math.min(sceneIndex, approxTotalScenes)}
          max={approxTotalScenes}
          showPercent={false}
          label="تقدمك في القصة"
        />
      </div>

      <SceneCard
        scene={game.scene}
        choices={game.visibleChoices}
        remaining={remaining}
        totalSeconds={game.timerSeconds}
        sceneNumber={sceneIndex}
        onChoose={game.choose}
      />

      <p className="mt-6 text-center text-xs text-zinc-600">
        استخدم مفاتيح 1 و 2 و 3 لاختيار سريع — الوقت بيعد لوحده لو محتار
      </p>

      {game.ending && (
        <EndingModal
          ending={game.ending}
          isNewEnding={game.isNewEnding}
          isFavorite={game.storageApi.favorites.includes(game.ending.id)}
          onToggleFavorite={() => game.storageApi.toggleFavorite(game.ending.id)}
          onRestart={game.restart}
          newAchievements={game.newlyUnlockedAchievements}
        />
      )}
    </div>
  )
}
