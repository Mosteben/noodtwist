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
]

// Given current stats and unlocked lists, returns the list of achievement
// ids that are newly unlocked (weren't unlocked before this evaluation).
export function evaluateAchievements({
  stats,
  endingsUnlocked,
  achievementsUnlocked,
  totalEndings,
  secretEndingIds,
}) {
  const newly = []
  for (const ach of ACHIEVEMENTS) {
    if (achievementsUnlocked.includes(ach.id)) continue
    const unlocked = ach.evaluate({
      stats,
      endingsUnlocked,
      totalEndings,
      secretEndingIds,
    })
    if (unlocked) newly.push(ach.id)
  }
  return newly
}

export function getAchievementById(id) {
  return ACHIEVEMENTS.find((a) => a.id === id) || null
}
