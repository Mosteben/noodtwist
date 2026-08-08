import { motion, AnimatePresence } from 'framer-motion'
import { Link } from 'react-router-dom'
import { HiOutlineRefresh, HiOutlineHome, HiOutlineLightningBolt } from 'react-icons/hi'
import { getAchievementById } from '../../utils/achievements.js'

export default function GameResult({
  winnerName,
  isTie = false,
  scoreLine,
  reactionTime,
  xpEarned = 0,
  newAchievements = [],
  onPlayAgain,
}) {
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
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.1, type: 'spring' }}
            className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-accent/10 text-3xl"
          >
            🏆
          </motion.div>

          {isTie ? (
            <h2 className="mb-2 font-display text-2xl font-bold text-white">تعادل!</h2>
          ) : (
            <>
              <p className="mb-1 text-xs font-bold uppercase tracking-widest text-accent">WINNER</p>
              <h2 className="mb-2 font-display text-2xl font-bold text-white">{winnerName}</h2>
            </>
          )}

          {scoreLine && <p className="mb-1 text-sm text-zinc-400">{scoreLine}</p>}
          {reactionTime !== undefined && reactionTime !== null && (
            <p className="mb-3 text-xs text-zinc-500">Reaction: {reactionTime}ms</p>
          )}

          {xpEarned > 0 && (
            <div className="mb-4 flex items-center justify-center gap-1.5 text-sm font-bold text-accent">
              <HiOutlineLightningBolt /> +{xpEarned} points
            </div>
          )}

          {newAchievements.length > 0 && (
            <div className="mb-5 space-y-2">
              {newAchievements.map((id) => {
                const ach = getAchievementById(id)
                if (!ach) return null
                return (
                  <div
                    key={id}
                    className="flex items-center gap-2 rounded-lg border border-accent/20 bg-accent/5 px-4 py-2 text-xs text-accent"
                  >
                    <span className="text-lg">{ach.icon}</span>
                    إنجاز جديد: {ach.title}
                  </div>
                )
              })}
            </div>
          )}

          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={onPlayAgain}
              className="flex items-center justify-center gap-1.5 rounded-xl bg-accent px-3 py-3 text-sm font-bold text-bg transition-transform hover:scale-105"
            >
              <HiOutlineRefresh />
              PLAY AGAIN
            </button>
            <Link
              to="/"
              className="flex items-center justify-center gap-1.5 rounded-xl border border-white/10 px-3 py-3 text-sm font-medium text-zinc-300 transition-colors hover:border-accent/40 hover:text-accent"
            >
              <HiOutlineHome />
              BACK TO GAMES
            </Link>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  )
}
