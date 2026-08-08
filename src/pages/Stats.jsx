import { motion } from 'framer-motion'
import {
  HiOutlineChartBar,
  HiOutlineLightningBolt,
  HiOutlineFilm,
  HiOutlineStar,
  HiOutlineBadgeCheck,
} from 'react-icons/hi'
import { useStorage } from '../hooks/useStorage.js'
import { ACHIEVEMENTS } from '../utils/achievements.js'
import { totalEndingsCount } from '../data/index.js'
import { getGame, gamesList } from '../games/index.js'
import { formatDuration, getFavoriteGameId } from '../utils/gameStats.js'

function StatCard({ label, value, icon: Icon }) {
  return (
    <div className="rounded-xl bg-card2 p-4 text-center">
      {Icon && <Icon className="mx-auto mb-1 text-lg text-accent" />}
      <p className="font-display text-2xl font-bold text-accent">{value}</p>
      <p className="mt-1 text-[11px] text-zinc-500">{label}</p>
    </div>
  )
}

export default function Stats() {
  const { stats, endingsUnlocked, achievementsUnlocked, gameStats } = useStorage()

  const totalGamesPlayed = gameStats?.totalGamesPlayed ?? 0
  const favoriteGameId = getFavoriteGameId(gameStats)
  const favoriteGame = favoriteGameId ? getGame(favoriteGameId) : null

  const totalWins = Object.values(gameStats?.byGame || {}).reduce(
    (sum, g) => sum + (g.wins?.p1 || 0) + (g.wins?.p2 || 0),
    0
  )
  const winRate = totalGamesPlayed > 0 ? Math.round((totalWins / totalGamesPlayed) * 100) : 0

  const bestReaction = Object.values(gameStats?.byGame || {}).reduce((best, g) => {
    if (g.bestReactionMs === null || g.bestReactionMs === undefined) return best
    return best === null ? g.bestReactionMs : Math.min(best, g.bestReactionMs)
  }, null)

  return (
    <div className="mx-auto max-w-3xl px-5 pb-24 pt-12">
      <motion.h1
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-2 font-display text-3xl font-black text-white"
      >
        YOUR STATS
      </motion.h1>
      <p className="mb-8 text-zinc-400">كل حاجة لعبتها في NoodTwist لحد دلوقتي.</p>

      <section className="mb-8 rounded-2xl border border-white/10 bg-card p-6">
        <h2 className="mb-4 flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-zinc-400">
          <HiOutlineChartBar /> Nood Games
        </h2>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <StatCard label="Games Played" value={totalGamesPlayed} />
          <StatCard label="Games Won" value={totalWins} icon={HiOutlineBadgeCheck} />
          <StatCard label="Win Rate" value={`${winRate}%`} />
          <StatCard label="Best Reaction" value={bestReaction !== null ? `${bestReaction}ms` : '—'} icon={HiOutlineLightningBolt} />
        </div>
        <p className="mt-4 text-center text-xs text-zinc-500">
          إجمالي وقت اللعب: {formatDuration(gameStats?.totalPlayTimeMs ?? 0)}
        </p>
        {favoriteGame && (
          <p className="mt-1 flex items-center justify-center gap-1.5 text-center text-xs text-zinc-500">
            <HiOutlineStar className="text-accent" /> لعبتك المفضلة: {favoriteGame.icon} {favoriteGame.title}
          </p>
        )}
      </section>

      <section className="mb-8 rounded-2xl border border-white/10 bg-card p-6">
        <h2 className="mb-4 flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-zinc-400">
          <HiOutlineFilm /> Plot Twist
        </h2>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <StatCard label="Endings Discovered" value={`${endingsUnlocked.length}/${totalEndingsCount}`} />
          <StatCard label="مرات اللعب" value={stats.runsStarted} />
          <StatCard label="اختيارات عملتها" value={stats.choicesMade} />
          <StatCard label="Achievements" value={`${achievementsUnlocked.length}/${ACHIEVEMENTS.length}`} />
        </div>
      </section>

      <section className="rounded-2xl border border-white/10 bg-card p-6">
        <h2 className="mb-4 text-sm font-bold uppercase tracking-wider text-zinc-400">تفصيل الألعاب</h2>
        <div className="space-y-3">
          {gamesList.map((g) => {
            const entry = gameStats?.byGame?.[g.id]
            const played = entry?.played ?? 0
            const wins = (entry?.wins?.p1 ?? 0) + (entry?.wins?.p2 ?? 0)
            return (
              <div key={g.id} className="flex items-center justify-between border-b border-white/5 pb-3 last:border-0 last:pb-0">
                <span className="flex items-center gap-2 text-sm text-zinc-200">
                  <span className="text-lg">{g.icon}</span> {g.title}
                </span>
                <span className="text-xs text-zinc-500">{played} لعبة · {wins} فوز</span>
              </div>
            )
          })}
        </div>
      </section>
    </div>
  )
}
