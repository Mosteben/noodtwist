import { motion, AnimatePresence } from 'framer-motion'
import { HiOutlineRefresh, HiOutlineHome, HiOutlineHeart, HiOutlineCollection } from 'react-icons/hi'
import { Link } from 'react-router-dom'

export default function EndingModal({
  ending,
  isNewEnding,
  isFavorite,
  onToggleFavorite,
  onRestart,
  newAchievements = [],
}) {
  if (!ending) return null

  return (
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 260, damping: 22 }}
          className="w-full max-w-md rounded-2xl border border-accent/30 bg-card p-7 text-center shadow-glow"
        >
          {isNewEnding && (
            <motion.p
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-2 text-xs font-bold uppercase tracking-widest text-accent"
            >
              نهاية جديدة اتفتحت
            </motion.p>
          )}

          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.15, type: 'spring' }}
            className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-accent/10 text-3xl"
          >
            {ending.icon}
          </motion.div>

          <h2 className="mb-2 font-display text-2xl font-bold text-white">{ending.title}</h2>
          <p className="mb-6 text-sm leading-relaxed text-zinc-400">{ending.text}</p>

          {newAchievements.length > 0 && (
            <div className="mb-6 rounded-lg border border-accent/20 bg-accent/5 px-4 py-3 text-xs text-accent">
              🏆 فتحت {newAchievements.length} إنجاز جديد! شوفهم في صفحة المجموعة.
            </div>
          )}

          <div className="mb-5 flex items-center justify-center gap-3">
            <button
              onClick={onToggleFavorite}
              className={`flex items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-medium transition-colors ${
                isFavorite
                  ? 'border-accent/50 bg-accent/10 text-accent'
                  : 'border-white/10 text-zinc-400 hover:border-accent/40 hover:text-accent'
              }`}
            >
              <HiOutlineHeart className={isFavorite ? 'fill-accent' : ''} />
              {isFavorite ? 'في المفضلة' : 'ضيف للمفضلة'}
            </button>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <button
              onClick={onRestart}
              className="col-span-1 flex flex-col items-center gap-1 rounded-xl bg-accent px-3 py-3 text-xs font-bold text-bg transition-transform hover:scale-105"
            >
              <HiOutlineRefresh className="text-lg" />
              العب تاني
            </button>
            <Link
              to="/collection"
              className="col-span-1 flex flex-col items-center gap-1 rounded-xl border border-white/10 px-3 py-3 text-xs font-medium text-zinc-300 transition-colors hover:border-accent/40 hover:text-accent"
            >
              <HiOutlineCollection className="text-lg" />
              المجموعة
            </Link>
            <Link
              to="/"
              className="col-span-1 flex flex-col items-center gap-1 rounded-xl border border-white/10 px-3 py-3 text-xs font-medium text-zinc-300 transition-colors hover:border-accent/40 hover:text-accent"
            >
              <HiOutlineHome className="text-lg" />
              الرئيسية
            </Link>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  )
}
