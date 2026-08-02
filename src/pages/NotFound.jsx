import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-lg flex-col items-center px-5 py-32 text-center">
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        className="mb-6 text-6xl"
      >
        🌀
      </motion.div>
      <h1 className="mb-2 font-display text-2xl font-bold text-white">الصفحة دي مش موجودة</h1>
      <p className="mb-8 text-zinc-400">
        يبدو إنك دخلت مكان مش من ضمن القصة. حتى الغرابة بتاعتنا ليها حدود.
      </p>
      <Link
        to="/"
        className="rounded-full bg-accent px-6 py-3 font-bold text-bg transition-transform hover:scale-105"
      >
        رجوع للرئيسية
      </Link>
    </div>
  )
}
