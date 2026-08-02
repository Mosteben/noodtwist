import { motion } from 'framer-motion'

const SIZE = 56
const STROKE = 4
const RADIUS = (SIZE - STROKE) / 2
const CIRCUMFERENCE = 2 * Math.PI * RADIUS

export default function Timer({ remaining, total }) {
  const percent = total > 0 ? remaining / total : 0
  const offset = CIRCUMFERENCE * (1 - percent)
  const isUrgent = remaining <= 3

  return (
    <div className="relative flex items-center justify-center" style={{ width: SIZE, height: SIZE }}>
      <svg width={SIZE} height={SIZE} className="-rotate-90">
        <circle
          cx={SIZE / 2}
          cy={SIZE / 2}
          r={RADIUS}
          fill="none"
          stroke="#27272a"
          strokeWidth={STROKE}
        />
        <circle
          cx={SIZE / 2}
          cy={SIZE / 2}
          r={RADIUS}
          fill="none"
          stroke={isUrgent ? '#ef4444' : '#FACC15'}
          strokeWidth={STROKE}
          strokeLinecap="round"
          strokeDasharray={CIRCUMFERENCE}
          strokeDashoffset={offset}
          className="timer-ring"
        />
      </svg>
      <motion.span
        key={remaining}
        initial={{ scale: 1.3, opacity: 0.6 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.2 }}
        className={`absolute font-display text-sm font-bold ${isUrgent ? 'text-red-500' : 'text-white'}`}
      >
        {remaining}
      </motion.span>
    </div>
  )
}
