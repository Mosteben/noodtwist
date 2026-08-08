import { useState } from 'react'
import { motion } from 'framer-motion'
import { HiOutlineUser, HiOutlinePlay } from 'react-icons/hi'
import { useStorage } from '../../hooks/useStorage.js'
import sounds from '../../utils/sounds.js'

export default function PlayerSetup({ game, onStart }) {
  const { playerNames, setPlayerNames } = useStorage()
  const [p1, setP1] = useState(playerNames.player1)
  const [p2, setP2] = useState(playerNames.player2)

  const handleStart = () => {
    const names = {
      player1: p1.trim() || 'Player 1',
      player2: p2.trim() || 'Player 2',
    }
    setPlayerNames(names)
    sounds.click()
    onStart(names)
  }

  return (
    <div className="mx-auto max-w-md px-5 pb-24 pt-12">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8 text-center"
      >
        <span className="mb-4 inline-block text-5xl">{game?.icon}</span>
        <h1 className="mb-2 font-display text-2xl font-black text-white">PLAYER SETUP</h1>
        <p className="text-sm text-zinc-400">{game?.title} — {game?.players} Players</p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.08 }}
        className="mb-4 rounded-2xl border border-white/10 bg-card p-5"
      >
        <label className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-accent">
          <HiOutlineUser /> Player 1 Name
        </label>
        <input
          value={p1}
          onChange={(e) => setP1(e.target.value)}
          placeholder="Player 1"
          maxLength={16}
          className="w-full rounded-xl border border-white/10 bg-card2 px-4 py-3 text-base text-white outline-none transition-colors focus:border-accent/60"
        />
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.14 }}
        className="mb-8 rounded-2xl border border-white/10 bg-card p-5"
      >
        <label className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-accent">
          <HiOutlineUser /> Player 2 Name
        </label>
        <input
          value={p2}
          onChange={(e) => setP2(e.target.value)}
          placeholder="Player 2"
          maxLength={16}
          className="w-full rounded-xl border border-white/10 bg-card2 px-4 py-3 text-base text-white outline-none transition-colors focus:border-accent/60"
        />
      </motion.div>

      <motion.button
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        onClick={handleStart}
        onMouseEnter={() => sounds.hover()}
        className="flex w-full items-center justify-center gap-2 rounded-full bg-accent py-4 text-lg font-black text-bg shadow-glow"
      >
        <HiOutlinePlay className="text-xl" />
        START GAME
      </motion.button>
    </div>
  )
}
