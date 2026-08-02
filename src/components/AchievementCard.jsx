import { motion } from 'framer-motion'
import { HiLockClosed } from 'react-icons/hi'

export default function AchievementCard({ achievement, isUnlocked, index = 0 }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.04 }}
      className={`flex items-center gap-4 rounded-xl border p-4 transition-colors ${
        isUnlocked ? 'border-accent/30 bg-accent/5' : 'border-white/5 bg-card2/60'
      }`}
    >
      <div
        className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-2xl ${
          isUnlocked ? 'bg-accent/15' : 'bg-white/5 grayscale'
        }`}
      >
        {isUnlocked ? achievement.icon : <HiLockClosed className="text-zinc-500" />}
      </div>
      <div className="min-w-0">
        <h4 className={`text-sm font-bold ${isUnlocked ? 'text-white' : 'text-zinc-500'}`}>
          {isUnlocked ? achievement.title : '؟؟؟'}
        </h4>
        <p className="truncate text-xs text-zinc-500">
          {isUnlocked ? achievement.description : 'لسه ما اتفتحش'}
        </p>
      </div>
    </motion.div>
  )
}
