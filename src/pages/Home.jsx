import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { HiArrowLeft } from 'react-icons/hi'
import { gamesList } from '../games/index.js'
import { arcList } from '../data/index.js'
import GameCard from '../components/games/GameCard.jsx'
import sounds from '../utils/sounds.js'

export default function Home() {
  const navigate = useNavigate()

  const goToGame = (gameId) => {
    navigate(`/games/${gameId}`)
  }

  const goToPlotTwist = () => {
    sounds.click()
    navigate('/plot-twist')
  }

  return (
    <div className="mx-auto max-w-6xl px-5 pb-24 pt-16">
      {/* Hero */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="mb-14 text-center"
      >
        <h1 className="font-display text-4xl font-black leading-tight text-white sm:text-6xl">
          NO<span className="text-accent">o</span>D Twist
        </h1>
        <p className="mx-auto mt-4 max-w-lg text-balance text-base text-zinc-400 sm:text-lg">
          زهقان؟ العب حاجة. قصص غريبة، أو ألعاب سريعة لشخصين — اختار وابدأ في ثواني.
        </p>
      </motion.div>

      {/* Plot Twist featured card */}
      <motion.button
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        whileHover={{ y: -4 }}
        onClick={goToPlotTwist}
        onMouseEnter={() => sounds.hover()}
        className="card-glow group mb-14 flex w-full flex-col items-center gap-4 rounded-3xl border border-accent/30 bg-gradient-to-br from-card to-card2 p-8 text-center transition-colors hover:border-accent/60 sm:flex-row sm:text-right"
      >
        <span className="text-6xl">🎬</span>
        <div className="flex-1">
          <span className="mb-1 inline-block rounded-full border border-accent/30 bg-accent/5 px-3 py-0.5 text-[10px] font-bold uppercase tracking-wider text-accent">
            Plot Twist
          </span>
          <h2 className="font-display text-2xl font-bold text-white">قصص تفاعلية مصرية</h2>
          <p className="text-sm text-zinc-500">
            كل اختيار بيوّرط أكتر — {arcList.length} عوالم قصصية ونهايات ماتتوقعش تجيلك.
          </p>
        </div>
        <span className="flex shrink-0 items-center gap-1 rounded-full bg-accent px-5 py-2.5 text-sm font-bold text-bg opacity-90 transition-opacity group-hover:opacity-100">
          العب <HiArrowLeft />
        </span>
      </motion.button>

      {/* Nood Games grid */}
      <motion.h2
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.15 }}
        className="mb-5 font-display text-lg font-bold text-white"
      >
        🎲 Nood Games — ألعاب سريعة لشخصين
      </motion.h2>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {gamesList.map((game, i) => (
          <GameCard key={game.id} game={game} index={i} onPlay={goToGame} />
        ))}
      </div>
    </div>
  )
}
