import { useNavigate } from 'react-router-dom'
import { HiOutlineArrowRight } from 'react-icons/hi'

export default function GameHeader({ title, icon, right = null }) {
  const navigate = useNavigate()
  return (
    <div className="mb-6 flex items-center justify-between">
      <button
        onClick={() => navigate('/')}
        className="flex items-center gap-1.5 text-sm text-zinc-500 transition-colors hover:text-accent"
      >
        <HiOutlineArrowRight />
        رجوع
      </button>
      <span className="flex items-center gap-2 text-sm text-zinc-400">
        <span className="text-lg">{icon}</span>
        {title}
      </span>
      <div className="min-w-[40px] text-left">{right}</div>
    </div>
  )
}
