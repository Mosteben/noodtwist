// Achievement definitions. Each achievement has an `evaluate` function that
// receives { stats, endingsUnlocked, achievementsUnlocked } and returns
// true if it should be (or already is) unlocked.

export const ACHIEVEMENTS = [
  {
    id: 'first_twist',
    title: 'أول لفة',
    description: 'خلّصت أول نهاية في اللعبة.',
    icon: '🌀',
    evaluate: ({ endingsUnlocked }) => endingsUnlocked.length >= 1,
  },
  {
    id: 'collector_10',
    title: 'جامع النهايات',
    description: 'فتحت 10 نهايات مختلفة.',
    icon: '🗂️',
    evaluate: ({ endingsUnlocked }) => endingsUnlocked.length >= 10,
  },
  {
    id: 'completionist',
    title: 'خلصان اللعبة',
    description: 'فتحت كل النهايات المتاحة.',
    icon: '👑',
    evaluate: ({ endingsUnlocked, totalEndings }) =>
      totalEndings > 0 && endingsUnlocked.length >= totalEndings,
  },
  {
    id: 'no_choice',
    title: 'سيبتها للقدر',
    description: 'خسرت لعبة من غير ما تختار — الوقت خلص وقرر بدالك.',
    icon: '⏱️',
    evaluate: ({ stats }) => stats.timeouts >= 1,
  },
  {
    id: 'speed_runner',
    title: 'أسرع من الشك',
    description: 'وصلت لنهاية في أقل من دقيقة.',
    icon: '⚡',
    evaluate: ({ stats }) => stats.fastestEndingMs !== null && stats.fastestEndingMs < 60000,
  },
  {
    id: 'secret_finder',
    title: 'اكتشفت السر',
    description: 'فتحت نهاية سرّية مش موجودة في القائمة العادية.',
    icon: '🕳️',
    evaluate: ({ endingsUnlocked, secretEndingIds }) =>
      endingsUnlocked.some((id) => secretEndingIds.includes(id)),
  },
  {
    id: 'wanderer',
    title: 'تايه في القصص',
    description: 'لعبت في 4 عوالم قصصية مختلفة.',
    icon: '🧭',
    evaluate: ({ stats }) => Object.keys(stats.arcsVisited || {}).length >= 4,
  },
  {
    id: 'veteran',
    title: 'محترف الغرابة',
    description: 'خلّصت 15 مرحلة كاملة (من بداية لنهاية).',
    icon: '🎖️',
    evaluate: ({ stats }) => stats.runsFinished >= 15,
  },

  // ---------- Nood Games achievements ----------
  {
    id: 'first_game',
    title: 'أول لعبة',
    description: 'العب أول لعبة من ألعاب NoodTwist.',
    icon: '🎮',
    evaluate: ({ gameStats }) => Boolean(gameStats) && gameStats.totalGamesPlayed >= 1,
  },
  {
    id: 'fast_hands',
    title: 'Fast Hands',
    description: 'اكسب Reflex Battle بأقل من 200ms.',
    icon: '⚡',
    evaluate: ({ gameStats }) => {
      const entry = gameStats?.byGame?.['reflex-battle']
      return Boolean(entry?.bestReactionMs !== null && entry?.bestReactionMs !== undefined && entry.bestReactionMs < 200)
    },
  },
  {
    id: 'untouchable',
    title: 'Untouchable',
    description: 'اكسب Don\'t Touch بدون False Start.',
    icon: '🔥',
    evaluate: ({ gameStats }) => Boolean(gameStats?.byGame?.['dont-touch']?.noFalseStartWin),
  },
  {
    id: 'rope_king',
    title: 'Rope King',
    description: 'اكسب Tug of War.',
    icon: '🪢',
    evaluate: ({ gameStats }) => {
      const entry = gameStats?.byGame?.['tug-of-war']
      return Boolean(entry && (entry.wins.p1 + entry.wins.p2) >= 1)
    },
  },
  {
    id: 'chicken_hunter',
    title: 'Chicken Hunter',
    description: 'اكسب 10 جولات من Catch The Chicken.',
    icon: '🐔',
    evaluate: ({ gameStats }) => {
      const entry = gameStats?.byGame?.['chicken-catch']
      return Boolean(entry && (entry.roundsWon.p1 + entry.roundsWon.p2) >= 10)
    },
  },
  {
    id: 'stone_face',
    title: 'Stone Face',
    description: 'اكسب Don\'t Laugh.',
    icon: '😂',
    evaluate: ({ gameStats }) => {
      const entry = gameStats?.byGame?.['dont-laugh']
      return Boolean(entry && (entry.wins.p1 + entry.wins.p2) >= 1)
    },
  },
  {
    id: 'movie_director',
    title: 'Movie Director',
    description: 'اكتشفت 10 نهايات في Plot Twist.',
    icon: '🎬',
    evaluate: ({ endingsUnlocked }) => endingsUnlocked.length >= 10,
  },
  {
    id: 'addicted',
    title: 'Addicted',
    description: 'العب 20 مباراة من ألعاب NoodTwist.',
    icon: '💀',
    evaluate: ({ gameStats }) => Boolean(gameStats) && gameStats.totalGamesPlayed >= 20,
  },
  {
    id: 'gunslinger',
    title: 'Gunslinger',
    description: 'اكسب مبارزة Quick Draw.',
    icon: '🤠',
    evaluate: ({ gameStats }) => {
      const entry = gameStats?.byGame?.['quick-draw']
      return Boolean(entry && (entry.wins.p1 + entry.wins.p2) >= 1)
    },
  },
  {
    id: 'nerves_of_steel',
    title: 'Nerves of Steel',
    description: 'اكسب Sudden Death من غير ما تدوس على ومضة كاذبة.',
    icon: '🧊',
    evaluate: ({ gameStats }) => {
      const entry = gameStats?.byGame?.['sudden-death']
      return Boolean(entry && (entry.wins.p1 + entry.wins.p2) >= 1)
    },
  },
  {
    id: 'snake_master',
    title: 'Snake Master',
    description: 'اكسب مبارزة الثعابين (Snake Duel) لأول مرة.',
    icon: '🐍',
    evaluate: ({ gameStats }) => {
      const entry = gameStats?.byGame?.['snake-duel']
      return Boolean(entry && (entry.wins.p1 + entry.wins.p2) >= 1)
    },
  },
  {
    id: 'sudoku_solver',
    title: 'Sudoku Solver',
    description: 'خلّص أول لغز سودوكو.',
    icon: '🧩',
    evaluate: ({ gameStats }) => {
      const byDiff = gameStats?.byGame?.['sudoku']?.byDifficulty
      if (!byDiff) return false
      return Object.values(byDiff).some((d) => d.completed >= 1)
    },
  },
  {
    id: 'sudoku_grandmaster',
    title: 'Sudoku Grandmaster',
    description: 'خلّص لغز سودوكو صعب.',
    icon: '🎓',
    evaluate: ({ gameStats }) => Boolean(gameStats?.byGame?.['sudoku']?.byDifficulty?.hard?.completed >= 1),
  },
  {
    id: 'dash_finisher',
    title: 'Dash Finisher',
    description: 'اوصل لآخر مرحلة Pixel Dash.',
    icon: '🏃',
    evaluate: ({ gameStats }) => Boolean(gameStats?.byGame?.['pixel-dash']?.completed >= 1),
  },
  {
    id: 'coin_perfectionist',
    title: 'Coin Perfectionist',
    description: 'خلّص Pixel Dash وجمعت كل العملات.',
    icon: '🪙',
    evaluate: ({ gameStats }) => Boolean(gameStats?.byGame?.['pixel-dash']?.allCoinsRuns >= 1),
  },
]

// Given current stats and unlocked lists, returns the list of achievement
// ids that are newly unlocked (weren't unlocked before this evaluation).
export function evaluateAchievements({
  stats,
  endingsUnlocked,
  achievementsUnlocked,
  totalEndings,
  secretEndingIds,
  gameStats, // optional: only passed when evaluating after a Nood Game session
}) {
  const newly = []
  for (const ach of ACHIEVEMENTS) {
    if (achievementsUnlocked.includes(ach.id)) continue
    const unlocked = ach.evaluate({
      stats,
      endingsUnlocked,
      totalEndings,
      secretEndingIds,
      gameStats,
    })
    if (unlocked) newly.push(ach.id)
  }
  return newly
}

export function getAchievementById(id) {
  return ACHIEVEMENTS.find((a) => a.id === id) || null
}
