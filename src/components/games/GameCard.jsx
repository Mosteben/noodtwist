import { motion } from 'framer-motion'
import { HiArrowLeft, HiOutlineUserGroup, HiOutlineClock } from 'react-icons/hi'
import sounds from '../../utils/sounds.js'

export default function GameCard({ game, index = 0, onPlay }) {
  return (
    <motion.button
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.05 * index }}
      whileHover={{ y: -6 }}
      onClick={() => {
        sounds.click()
        onPlay(game.id)
      }}
      onMouseEnter={() => sounds.hover()}
      className="card-glow group flex flex-col items-start rounded-2xl border border-white/10 bg-card p-6 text-right transition-colors hover:border-accent/50"
    >
      <span className="mb-4 text-4xl">{game.icon}</span>
      {game.intense && (
        <span className="mb-2 inline-block rounded-full border border-red-500/40 bg-red-500/10 px-2.5 py-0.5 text-[10px] font-bold text-red-400">
          🔥 حماسية
        </span>
      )}
      <h3 className="mb-1 font-display text-lg font-bold text-white">{game.title}</h3>
      <p className="mb-4 text-sm text-zinc-500">{game.tagline}</p>

      <div className="mb-4 flex flex-wrap items-center gap-3 text-xs text-zinc-500">
        <span className="flex items-center gap-1">
          <HiOutlineUserGroup /> {game.players} Players
        </span>
        <span className="flex items-center gap-1">
          <HiOutlineClock /> {game.duration}
        </span>
      </div>

      <span className="mt-auto flex items-center gap-1 self-end rounded-full bg-accent px-4 py-2 text-xs font-bold text-bg opacity-90 transition-opacity group-hover:opacity-100">
        Play <HiArrowLeft />
      </span>
    </motion.button>
  )
}
