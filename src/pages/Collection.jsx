import { useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { HiOutlineHeart, HiLockClosed } from 'react-icons/hi'
import { endingsList, arcList, totalEndingsCount } from '../data/index.js'
import { ACHIEVEMENTS } from '../utils/achievements.js'
import { useStorage } from '../hooks/useStorage.js'
import ProgressBar from '../components/ProgressBar.jsx'
import AchievementCard from '../components/AchievementCard.jsx'
import sounds from '../utils/sounds.js'

const TABS = [
  { id: 'endings', label: 'النهايات' },
  { id: 'achievements', label: 'الإنجازات' },
  { id: 'favorites', label: 'المفضلة' },
]

export default function Collection() {
  const { endingsUnlocked, achievementsUnlocked, favorites, toggleFavorite } = useStorage()
  const [tab, setTab] = useState('endings')
  const [arcFilter, setArcFilter] = useState('all')

  const filteredEndings = useMemo(() => {
    let list = endingsList
    if (tab === 'favorites') list = list.filter((e) => favorites.includes(e.id))
    if (arcFilter !== 'all') list = list.filter((e) => e.arc === arcFilter)
    return list
  }, [tab, arcFilter, favorites])

  return (
    <div className="mx-auto max-w-5xl px-5 pb-24 pt-12">
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="mb-10">
        <h1 className="mb-2 font-display text-3xl font-black text-white">المجموعة</h1>
        <p className="mb-6 text-zinc-400">كل النهايات والإنجازات اللي اكتشفتها لحد دلوقتي.</p>
        <div className="max-w-md">
          <ProgressBar
            value={endingsUnlocked.length}
            max={totalEndingsCount}
            label={`${endingsUnlocked.length} / ${totalEndingsCount} نهاية`}
          />
        </div>
      </motion.div>

      <div className="mb-6 flex flex-wrap items-center gap-2">
        {TABS.map((t) => (
          <button
            key={t.id}
            onClick={() => {
              sounds.click()
              setTab(t.id)
            }}
            className={`rounded-full px-4 py-2 text-sm font-medium transition-colors ${
              tab === t.id ? 'bg-accent text-bg' : 'bg-card2 text-zinc-400 hover:text-white'
            }`}
          >
            {t.label}
          </button>
        ))}

        {tab !== 'achievements' && (
          <>
            <span className="mx-1 h-5 w-px bg-white/10" />
            <button
              onClick={() => setArcFilter('all')}
              className={`rounded-full px-3 py-2 text-xs font-medium transition-colors ${
                arcFilter === 'all' ? 'text-accent' : 'text-zinc-500 hover:text-white'
              }`}
            >
              الكل
            </button>
            {arcList.map((arc) => (
              <button
                key={arc.id}
                onClick={() => setArcFilter(arc.id)}
                className={`rounded-full px-3 py-2 text-xs font-medium transition-colors ${
                  arcFilter === arc.id ? 'text-accent' : 'text-zinc-500 hover:text-white'
                }`}
              >
                {arc.icon} {arc.title}
              </button>
            ))}
          </>
        )}
      </div>

      {tab === 'achievements' ? (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {ACHIEVEMENTS.map((ach, i) => (
            <AchievementCard
              key={ach.id}
              achievement={ach}
              isUnlocked={achievementsUnlocked.includes(ach.id)}
              index={i}
            />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredEndings.length === 0 && (
            <p className="col-span-full py-12 text-center text-sm text-zinc-500">
              مفيش حاجة هنا لسه — روح العب!
            </p>
          )}
          {filteredEndings.map((ending, i) => {
            const isUnlocked = endingsUnlocked.includes(ending.id)
            const isFav = favorites.includes(ending.id)
            return (
              <motion.div
                key={ending.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.03 }}
                className={`relative rounded-xl border p-5 transition-colors ${
                  isUnlocked
                    ? 'border-white/10 bg-card hover:border-accent/40'
                    : 'border-white/5 bg-card2/50'
                }`}
              >
                {isUnlocked && ending.secret && (
                  <span className="absolute left-3 top-3 rounded-full bg-accent/15 px-2 py-0.5 text-[10px] font-bold text-accent">
                    سرّية
                  </span>
                )}
                {isUnlocked && (
                  <button
                    onClick={() => toggleFavorite(ending.id)}
                    className="absolute right-3 top-3 text-zinc-500 hover:text-accent"
                  >
                    <HiOutlineHeart className={isFav ? 'fill-accent text-accent' : ''} />
                  </button>
                )}

                <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-black/20 text-2xl">
                  {isUnlocked ? ending.icon : <HiLockClosed className="text-zinc-600" />}
                </div>
                <h3 className={`mb-1 font-display text-sm font-bold ${isUnlocked ? 'text-white' : 'text-zinc-600'}`}>
                  {isUnlocked ? ending.title : 'نهاية مقفولة'}
                </h3>
                <p className="text-xs leading-relaxed text-zinc-500">
                  {isUnlocked ? ending.text : 'العب القصة دي لحد النهاية عشان تفتحها.'}
                </p>
              </motion.div>
            )
          })}
        </div>
      )}
    </div>
  )
}
