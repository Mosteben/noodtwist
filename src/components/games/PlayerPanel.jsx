import { motion } from 'framer-motion'

// A full-height tappable zone for one player. Used by split-screen duel
// games (Don't Touch). Supports both click and touch, and disables the
// browser's default touch behaviors (scroll/zoom/callout) so fast taps
// register cleanly on mobile.
export default function PlayerPanel({
  label,
  sublabel,
  onAction,
  disabled = false,
  tone = 'default', // 'default' | 'wait' | 'go' | 'lose' | 'win'
  children,
}) {
  const toneClasses = {
    default: 'bg-card2 border-white/10',
    wait: 'bg-card2 border-white/10',
    go: 'bg-accent/20 border-accent',
    lose: 'bg-red-500/10 border-red-500/40',
    win: 'bg-accent/20 border-accent',
  }

  const handle = (e) => {
    e.preventDefault()
    if (disabled) return
    onAction?.()
  }

  return (
    <motion.button
      type="button"
      disabled={disabled}
      onPointerDown={handle}
      whileTap={{ scale: 0.97 }}
      style={{ touchAction: 'none', userSelect: 'none' }}
      className={`flex h-full min-h-[220px] w-full flex-col items-center justify-center gap-2 rounded-2xl border-2 p-6 text-center transition-colors ${toneClasses[tone]}`}
    >
      <span className="text-sm font-bold uppercase tracking-wider text-zinc-400">{label}</span>
      {sublabel && <span className="font-display text-3xl font-black text-white">{sublabel}</span>}
      {children}
    </motion.button>
  )
}
