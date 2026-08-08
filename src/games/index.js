// -----------------------------------------------------------------------
// Registry of all "Nood Games" (the quick 2-player mini-games, as opposed
// to Plot Twist's story arcs in src/data/). To add a new game: create
// src/games/<Name>/<Name>.jsx, add its metadata below, then register the
// component in pages/GamePlay.jsx's gameComponents map. Nothing else
// needs to change — GameHub (Home), PlayerSetup and Stats all read from
// this list.
// -----------------------------------------------------------------------

export const gamesList = [
  {
    id: 'dont-touch',
    title: "Don't Touch",
    tagline: 'ماتدوسش الغلط.',
    icon: '🧨',
    players: 2,
    duration: '~30 ثانية',
    color: '#FACC15',
  },
  {
    id: 'reflex-battle',
    title: 'Reflex Battle',
    tagline: 'أول ما تشوف NOW! دوس.',
    icon: '⚡',
    players: 2,
    duration: '~1 دقيقة',
    color: '#FACC15',
  },
  {
    id: 'tug-of-war',
    title: 'Tug of War',
    tagline: 'اشدّ الحبل لناحيتك.',
    icon: '🪢',
    players: 2,
    duration: '~40 ثانية',
    color: '#FACC15',
  },
  {
    id: 'chicken-catch',
    title: 'Catch The Chicken',
    tagline: 'امسك الفرخة قبله.',
    icon: '🐔',
    players: 2,
    duration: '~1 دقيقة',
    color: '#FACC15',
  },
  {
    id: 'catch',
    title: 'Catch',
    tagline: 'دوس على الهدف بسرعة.',
    icon: '🐟',
    players: 2,
    duration: '~1 دقيقة',
    color: '#FACC15',
  },
  {
    id: 'dont-laugh',
    title: "Don't Laugh",
    tagline: 'مايبانش عليك انك بتضحك.',
    icon: '😂',
    players: 2,
    duration: '~1 دقيقة',
    color: '#FACC15',
  },
  {
    id: 'quick-draw',
    title: 'Quick Draw',
    tagline: 'مبارزة حاسمة — اللي يسحب الأول يكسب.',
    icon: '🤠',
    players: 2,
    duration: '~30 ثانية',
    color: '#FACC15',
    intense: true,
  },
  {
    id: 'sudden-death',
    title: 'Sudden Death',
    tagline: 'حياة واحدة. غلطة واحدة وخلاص.',
    icon: '💥',
    players: 2,
    duration: '~20 ثانية',
    color: '#FACC15',
    intense: true,
  },
  {
    id: 'snake-duel',
    title: 'Snake Duel',
    tagline: 'ثعبانين، خط واحد، أول واحد يخبط يخرج.',
    icon: '🐍',
    players: 2,
    duration: '~30 ثانية',
    color: '#4ADE80',
    intense: true,
  },
  {
    id: 'sudoku',
    title: 'Sudoku',
    tagline: 'لعبة فردي — هدّي أعصابك وحل اللغز.',
    icon: '🧩',
    players: 1,
    duration: '~10-20 دقيقة',
    color: '#A78BFA',
  },
  {
    id: 'pixel-dash',
    title: 'Pixel Dash',
    tagline: 'لعبة فردي — منصات، عملات، وأعداء تنط فوقهم.',
    icon: '🏃',
    players: 1,
    duration: '~3-5 دقايق',
    color: '#38BDF8',
  },
]

export const gamesById = Object.fromEntries(gamesList.map((g) => [g.id, g]))

export function getGame(gameId) {
  return gamesById[gameId] || null
}
