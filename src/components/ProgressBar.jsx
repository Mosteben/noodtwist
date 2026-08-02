import { motion } from 'framer-motion'

export default function ProgressBar({ value = 0, max = 100, label, showPercent = true }) {
  const percent = max > 0 ? Math.min(100, Math.round((value / max) * 100)) : 0

  return (
    <div className="w-full">
      {(label || showPercent) && (
        <div className="mb-2 flex items-center justify-between text-xs text-zinc-400">
          {label && <span>{label}</span>}
          {showPercent && <span className="font-medium text-accent">{percent}%</span>}
        </div>
      )}
      <div className="h-2 w-full overflow-hidden rounded-full bg-card2">
        <motion.div
          className="h-full rounded-full bg-gradient-to-l from-accent to-amber-500"
          initial={{ width: 0 }}
          animate={{ width: `${percent}%` }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
        />
      </div>
    </div>
  )
}
