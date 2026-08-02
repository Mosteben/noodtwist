import { motion, AnimatePresence } from 'framer-motion'
import ChoiceButton from './ChoiceButton.jsx'
import Timer from './Timer.jsx'

export default function SceneCard({ scene, choices, remaining, totalSeconds, onChoose, sceneNumber }) {
  if (!scene) return null

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={scene.id}
        initial={{ opacity: 0, rotateX: -6, y: 24 }}
        animate={{ opacity: 1, rotateX: 0, y: 0 }}
        exit={{ opacity: 0, scale: 0.97, y: -12 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        style={{ transformPerspective: 1200 }}
        className="w-full rounded-2xl border border-white/10 bg-card p-6 shadow-card card-glow sm:p-8"
      >
        <div className="mb-5 flex items-start justify-between gap-4">
          <div>
            <p className="mb-1 text-xs font-medium uppercase tracking-wider text-accent/80">
              مشهد {sceneNumber}
            </p>
            <h2 className="font-display text-xl font-bold text-white sm:text-2xl">{scene.title}</h2>
          </div>
          <Timer remaining={remaining} total={totalSeconds} />
        </div>

        <p className="mb-8 text-balance text-base leading-loose text-zinc-150 sm:text-lg">
          {scene.text}
        </p>

        <div className="flex flex-col gap-3">
          {choices.map((choice, i) => (
            <ChoiceButton
              key={choice.text}
              text={choice.text}
              index={i}
              isHidden={Boolean(choice.requires)}
              onClick={() => onChoose(choice)}
            />
          ))}
        </div>
      </motion.div>
    </AnimatePresence>
  )
}
