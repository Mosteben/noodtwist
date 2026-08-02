import { motion } from 'framer-motion'
import { HiOutlineSparkles } from 'react-icons/hi'
import sounds from '../utils/sounds.js'

export default function ChoiceButton({ text, onClick, index = 0, isHidden = false }) {
  return (
    <motion.button
      type="button"
      onClick={onClick}
      onMouseEnter={() => sounds.hover()}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.15 + index * 0.08, duration: 0.35 }}
      whileHover={{ scale: 1.015, x: -4 }}
      whileTap={{ scale: 0.98 }}
      className={`group flex w-full items-center justify-between gap-3 rounded-xl border px-5 py-4 text-right transition-colors ${
        isHidden
          ? 'border-accent/40 bg-accent/5 hover:border-accent hover:bg-accent/10'
          : 'border-white/10 bg-card2 hover:border-accent/60 hover:bg-card'
      }`}
    >
      <span className="text-sm font-medium leading-relaxed text-zinc-150 group-hover:text-white sm:text-base">
        {text}
      </span>
      {isHidden ? (
        <HiOutlineSparkles className="shrink-0 text-lg text-accent" />
      ) : (
        <span className="shrink-0 text-lg text-zinc-600 transition-transform group-hover:-translate-x-1 group-hover:text-accent">
          ←
        </span>
      )}
    </motion.button>
  )
}
