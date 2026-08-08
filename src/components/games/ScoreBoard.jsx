import { motion } from 'framer-motion'

export default function ScoreBoard({ p1Name, p2Name, p1Score, p2Score, round, totalRounds }) {
  return (
    <div className="mb-6 flex items-center justify-between rounded-2xl border border-white/10 bg-card p-4">
      <div className="flex flex-col items-center">
        <span className="text-xs font-medium text-zinc-500">{p1Name}</span>
        <motion.span
          key={`p1-${p1Score}`}
          initial={{ scale: 1.3 }}
          animate={{ scale: 1 }}
          className="font-display text-2xl font-black text-accent"
        >
          {p1Score}
        </motion.span>
      </div>

      {round !== undefined && (
        <span className="rounded-full bg-card2 px-3 py-1 text-xs font-medium text-zinc-500">
          جولة {round}{totalRounds ? ` / ${totalRounds}` : ''}
        </span>
      )}

      <div className="flex flex-col items-center">
        <span className="text-xs font-medium text-zinc-500">{p2Name}</span>
        <motion.span
          key={`p2-${p2Score}`}
          initial={{ scale: 1.3 }}
          animate={{ scale: 1 }}
          className="font-display text-2xl font-black text-accent"
        >
          {p2Score}
        </motion.span>
      </div>
    </div>
  )
}
