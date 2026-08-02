import { motion } from 'framer-motion'

export default function Loader({ label = 'بيحصل حاجة...' }) {
  return (
    <div className="flex flex-col items-center justify-center gap-4 py-24">
      <motion.div
        className="h-10 w-10 rounded-full border-2 border-zinc-700 border-t-accent"
        animate={{ rotate: 360 }}
        transition={{ duration: 0.9, repeat: Infinity, ease: 'linear' }}
      />
      <p className="text-sm text-zinc-400">{label}</p>
    </div>
  )
}
