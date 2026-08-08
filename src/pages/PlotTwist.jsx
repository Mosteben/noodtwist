import { useMemo } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { HiOutlineSparkles, HiOutlineCalendar, HiArrowLeft, HiOutlineArrowRight } from 'react-icons/hi'
import { arcList, totalEndingsCount } from '../data/index.js'
import { getRandomArcId } from '../utils/gameEngine.js'
import { seededPick, todayKey } from '../utils/random.js'
import { useStorage } from '../hooks/useStorage.js'
import sounds from '../utils/sounds.js'
import ProgressBar from '../components/ProgressBar.jsx'

export default function PlotTwist() {
  const navigate = useNavigate()
  const { endingsUnlocked } = useStorage()

  const dailyArc = useMemo(() => seededPick(arcList, todayKey()), [])

  const goPlay = (arcId) => {
    sounds.click()
    navigate(`/game/${arcId}`)
  }

  const goRandom = () => {
    sounds.click()
    const arcId = getRandomArcId()
    navigate(`/game/${arcId}`)
  }

  return (
    <div className="mx-auto max-w-6xl px-5 pb-24 pt-16">
      <Link
        to="/"
        className="mb-8 inline-flex items-center gap-1.5 text-sm text-zinc-500 transition-colors hover:text-accent"
      >
        <HiOutlineArrowRight />
        رجوع لـ NoodTwist
      </Link>

      {/* Hero */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="mb-16 text-center"
      >
        <span className="mb-4 inline-block rounded-full border border-accent/30 bg-accent/5 px-4 py-1 text-xs font-medium text-accent">
          كل قصة بتبدأ عادي جدًا
        </span>
        <h1 className="font-display text-4xl font-black leading-tight text-white sm:text-6xl">
          NO<span className="text-accent">o</span>D Twist
        </h1>
        <p className="mx-auto mt-4 max-w-lg text-balance text-base text-zinc-400 sm:text-lg">
          كل اختيار بيوّرط أكتر. عالم مصري عادي جدًا... لحد ما حاجة غريبة تحصل، وكل الناس حواليك بتتعامل معاها وكأنها طبيعية.
        </p>

        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <button
            onClick={goRandom}
            onMouseEnter={() => sounds.hover()}
            className="group flex items-center gap-2 rounded-full bg-accent px-7 py-3.5 font-bold text-bg shadow-glow transition-transform hover:scale-105"
          >
            <HiOutlineSparkles className="text-lg" />
            ابدأ قصة عشوائية
            <HiArrowLeft className="text-lg transition-transform group-hover:-translate-x-1" />
          </button>
          {dailyArc && (
            <button
              onClick={() => goPlay(dailyArc.id)}
              onMouseEnter={() => sounds.hover()}
              className="flex items-center gap-2 rounded-full border border-white/15 px-6 py-3.5 font-medium text-zinc-200 transition-colors hover:border-accent/50 hover:text-accent"
            >
              <HiOutlineCalendar className="text-lg" />
              قصة اليوم: {dailyArc.title}
            </button>
          )}
        </div>
      </motion.div>

      {/* Progress teaser */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.2 }}
        className="mx-auto mb-14 max-w-md rounded-xl border border-white/10 bg-card/60 p-4"
      >
        <ProgressBar
          value={endingsUnlocked.length}
          max={totalEndingsCount}
          label={`فتحت ${endingsUnlocked.length} من ${totalEndingsCount} نهاية`}
        />
      </motion.div>

      {/* Arc grid */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {arcList.map((arc, i) => (
          <motion.button
            key={arc.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 + i * 0.08 }}
            whileHover={{ y: -6 }}
            onClick={() => goPlay(arc.id)}
            onMouseEnter={() => sounds.hover()}
            className="card-glow group flex flex-col items-start rounded-2xl border border-white/10 bg-card p-6 text-right transition-colors hover:border-accent/50"
          >
            <span className="mb-4 text-4xl">{arc.icon}</span>
            <h3 className="mb-1 font-display text-lg font-bold text-white">{arc.title}</h3>
            <p className="text-sm text-zinc-500">{arc.subtitle}</p>
            <span className="mt-4 flex items-center gap-1 text-xs font-medium text-accent opacity-0 transition-opacity group-hover:opacity-100">
              ابدأ <HiArrowLeft />
            </span>
          </motion.button>
        ))}
      </div>
    </div>
  )
}
