import { Link, useLocation } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  HiOutlineCollection,
  HiOutlineCog,
  HiOutlineInformationCircle,
  HiOutlineHome,
  HiOutlineChartBar,
} from 'react-icons/hi'

const links = [
  { to: '/', label: 'الرئيسية', icon: HiOutlineHome },
  { to: '/collection', label: 'المجموعة', icon: HiOutlineCollection },
  { to: '/stats', label: 'إحصائياتي', icon: HiOutlineChartBar },
  { to: '/settings', label: 'الإعدادات', icon: HiOutlineCog },
  { to: '/credits', label: 'عن اللعبة', icon: HiOutlineInformationCircle },
]

export default function Header() {
  const location = useLocation()

  return (
    <header className="sticky top-0 z-40 border-b border-white/5 bg-bg/80 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4">
        <Link to="/" className="flex items-center gap-2 group">
          <span className="font-display text-xl font-black tracking-tight text-white">
            NO<span className="text-accent">o</span>D
            <span className="text-zinc-500"> Twist</span>
          </span>
        </Link>

        <nav className="flex items-center gap-1 overflow-x-auto scrollbar-none">
          {links.map((link) => {
            const isActive = location.pathname === link.to
            const Icon = link.icon
            return (
              <Link key={link.to} to={link.to} className="relative shrink-0 px-3 py-2 group">
                <span
                  className={`flex items-center gap-1.5 text-sm font-medium transition-colors ${
                    isActive ? 'text-accent' : 'text-zinc-400 group-hover:text-white'
                  }`}
                >
                  <Icon className="hidden sm:inline text-base" />
                  {link.label}
                </span>
                {isActive && (
                  <motion.div
                    layoutId="nav-underline"
                    className="absolute inset-x-2 -bottom-[1px] h-[2px] rounded-full bg-accent"
                  />
                )}
              </Link>
            )
          })}
        </nav>
      </div>
    </header>
  )
}
