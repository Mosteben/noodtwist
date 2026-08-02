import { useState } from 'react'
import { motion } from 'framer-motion'
import { HiOutlineVolumeUp, HiOutlineMusicNote, HiOutlineTrash, HiOutlineChartBar } from 'react-icons/hi'
import { useStorage } from '../hooks/useStorage.js'
import { setSoundEnabled } from '../utils/sounds.js'

function Toggle({ checked, onChange }) {
  return (
    <button
      onClick={onChange}
      className={`relative h-7 w-12 shrink-0 rounded-full transition-colors ${checked ? 'bg-accent' : 'bg-zinc-700'}`}
    >
      <motion.span
        layout
        transition={{ type: 'spring', stiffness: 500, damping: 30 }}
        className="absolute top-1 h-5 w-5 rounded-full bg-white"
        style={{ [checked ? 'right' : 'left']: 4 }}
      />
    </button>
  )
}

export default function Settings() {
  const { settings, updateSettings, stats, resetAll } = useStorage()
  const [confirmReset, setConfirmReset] = useState(false)

  const handleToggleSound = () => {
    const next = !settings.soundEnabled
    updateSettings({ soundEnabled: next })
    setSoundEnabled(next)
  }

  const handleReset = () => {
    if (!confirmReset) {
      setConfirmReset(true)
      return
    }
    resetAll()
    setConfirmReset(false)
  }

  const minutes = stats.fastestEndingMs ? Math.floor(stats.fastestEndingMs / 60000) : null
  const seconds = stats.fastestEndingMs ? Math.floor((stats.fastestEndingMs % 60000) / 1000) : null

  return (
    <div className="mx-auto max-w-2xl px-5 pb-24 pt-12">
      <motion.h1
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8 font-display text-3xl font-black text-white"
      >
        الإعدادات
      </motion.h1>

      <section className="mb-8 rounded-2xl border border-white/10 bg-card p-6">
        <h2 className="mb-4 text-sm font-bold uppercase tracking-wider text-zinc-400">الصوت</h2>
        <div className="flex items-center justify-between py-3">
          <span className="flex items-center gap-2 text-sm text-zinc-200">
            <HiOutlineVolumeUp className="text-lg" /> أصوات التأثيرات (هوفر، اختيار، إنجاز)
          </span>
          <Toggle checked={settings.soundEnabled} onChange={handleToggleSound} />
        </div>
        <div className="flex items-center justify-between border-t border-white/5 py-3">
          <span className="flex items-center gap-2 text-sm text-zinc-200">
            <HiOutlineMusicNote className="text-lg" /> موسيقى خلفية (قريبًا)
          </span>
          <Toggle
            checked={settings.musicEnabled}
            onChange={() => updateSettings({ musicEnabled: !settings.musicEnabled })}
          />
        </div>
      </section>

      <section className="mb-8 rounded-2xl border border-white/10 bg-card p-6">
        <h2 className="mb-4 flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-zinc-400">
          <HiOutlineChartBar /> إحصائياتك
        </h2>
        <div className="grid grid-cols-2 gap-4 text-center sm:grid-cols-4">
          <Stat label="مرات اللعب" value={stats.runsStarted} />
          <Stat label="نهايات وصلتلها" value={stats.runsFinished} />
          <Stat label="اختيارات عملتها" value={stats.choicesMade} />
          <Stat label="مرات ماخترتش" value={stats.timeouts} />
        </div>
        {stats.fastestEndingMs !== null && (
          <p className="mt-4 text-center text-xs text-zinc-500">
            أسرع نهاية: {minutes}:{String(seconds).padStart(2, '0')} دقيقة
          </p>
        )}
      </section>

      <section className="rounded-2xl border border-red-500/20 bg-red-500/5 p-6">
        <h2 className="mb-2 text-sm font-bold uppercase tracking-wider text-red-400">منطقة الخطر</h2>
        <p className="mb-4 text-xs text-zinc-500">هيمسح كل التقدم، النهايات، الإنجازات، والمفضلة بتاعتك.</p>
        <button
          onClick={handleReset}
          className={`flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
            confirmReset ? 'bg-red-500 text-white' : 'border border-red-500/40 text-red-400 hover:bg-red-500/10'
          }`}
        >
          <HiOutlineTrash />
          {confirmReset ? 'متأكد؟ دوس تاني عشان تأكد' : 'امسح كل التقدم'}
        </button>
      </section>
    </div>
  )
}

function Stat({ label, value }) {
  return (
    <div className="rounded-xl bg-card2 p-4">
      <p className="font-display text-2xl font-bold text-accent">{value}</p>
      <p className="mt-1 text-[11px] text-zinc-500">{label}</p>
    </div>
  )
}
