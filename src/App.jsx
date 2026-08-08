import { Routes, Route } from 'react-router-dom'
import Header from './components/Header.jsx'
import Footer from './components/Footer.jsx'
import Background from './components/Background.jsx'
import Home from './pages/Home.jsx'
import PlotTwist from './pages/PlotTwist.jsx'
import Game from './pages/Game.jsx'
import GamePlay from './pages/GamePlay.jsx'
import Stats from './pages/Stats.jsx'
import Collection from './pages/Collection.jsx'
import Settings from './pages/Settings.jsx'
import Credits from './pages/Credits.jsx'
import NotFound from './pages/NotFound.jsx'

export default function App() {
  return (
    <div className="relative min-h-screen">
      <Background />
      <Header />
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/plot-twist" element={<PlotTwist />} />
          <Route path="/game/:arcId" element={<Game />} />
          <Route path="/games/:gameId" element={<GamePlay />} />
          <Route path="/stats" element={<Stats />} />
          <Route path="/collection" element={<Collection />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="/credits" element={<Credits />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <Footer />
    </div>
  )
}
