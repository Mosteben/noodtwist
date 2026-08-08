import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { getGame } from '../games/index.js'
import { useStorage } from '../hooks/useStorage.js'
import PlayerSetup from '../components/games/PlayerSetup.jsx'

import DontTouch from '../games/DontTouch/DontTouch.jsx'
import ReflexBattle from '../games/ReflexBattle/ReflexBattle.jsx'
import TugOfWar from '../games/TugOfWar/TugOfWar.jsx'
import ChickenCatch from '../games/ChickenCatch/ChickenCatch.jsx'
import Catch from '../games/Catch/Catch.jsx'
import DontLaugh from '../games/DontLaugh/DontLaugh.jsx'
import QuickDraw from '../games/QuickDraw/QuickDraw.jsx'
import SuddenDeath from '../games/SuddenDeath/SuddenDeath.jsx'
import SnakeDuel from '../games/SnakeDuel/SnakeDuel.jsx'
import Sudoku from '../games/Sudoku/Sudoku.jsx'
import PixelDash from '../games/PixelDash/PixelDash.jsx'

// Registry mapping gameId -> component. Add new games here once their
// metadata is registered in games/index.js.
const gameComponents = {
  'dont-touch': DontTouch,
  'reflex-battle': ReflexBattle,
  'tug-of-war': TugOfWar,
  'chicken-catch': ChickenCatch,
  catch: Catch,
  'dont-laugh': DontLaugh,
  'quick-draw': QuickDraw,
  'sudden-death': SuddenDeath,
  'snake-duel': SnakeDuel,
  sudoku: Sudoku,
  'pixel-dash': PixelDash,
}

export default function GamePlay() {
  const { gameId } = useParams()
  const game = getGame(gameId)
  const GameComponent = gameId ? gameComponents[gameId] : null
  const { playerNames } = useStorage()

  const [started, setStarted] = useState(false)
  const [activeNames, setActiveNames] = useState(playerNames)

  useEffect(() => {
    if (!game) return
    document.title = `${game.title} — NoodTwist`
  }, [game])

  // Reset the setup flow whenever the game changes.
  useEffect(() => {
    setStarted(false)
  }, [gameId])

  // Single-player games (players === 1) skip the 2-player name-entry
  // screen entirely and jump straight into the game.
  useEffect(() => {
    if (game?.players === 1) {
      setActiveNames(playerNames)
      setStarted(true)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [game, gameId])

  if (!game || !GameComponent) {
    return (
      <div className="mx-auto max-w-lg px-5 py-24 text-center">
        <h1 className="mb-3 font-display text-2xl font-bold text-white">مفيش لعبة بالاسم ده</h1>
        <p className="mb-6 text-zinc-400">جرب ترجع لصفحة الألعاب وتختار لعبة تانية.</p>
        <Link to="/" className="text-accent underline">
          الرئيسية
        </Link>
      </div>
    )
  }

  if (!started) {
    return (
      <PlayerSetup
        game={game}
        onStart={(names) => {
          setActiveNames(names)
          setStarted(true)
        }}
      />
    )
  }

  return <GameComponent key={gameId} playerNames={activeNames} gameMeta={game} />
}
