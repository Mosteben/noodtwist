import { motion } from 'framer-motion'
import { HiOutlineCode, HiOutlineColorSwatch, HiOutlineBookOpen } from 'react-icons/hi'
import { arcList, totalScenesCount, totalEndingsCount } from '../data/index.js'

export default function Credits() {
  return (
    <div className="mx-auto max-w-2xl px-5 pb-24 pt-12">
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="mb-2 font-display text-3xl font-black text-white">عن اللعبة</h1>
        <p className="mb-10 text-zinc-400">
          <span className="font-bold text-accent">NOoD Twist</span> — كل اختيار بيوّرط أكتر.
        </p>
      </motion.div>

      <section className="mb-8 rounded-2xl border border-white/10 bg-card p-6">
        <h2 className="mb-3 flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-zinc-400">
          <HiOutlineBookOpen /> الفكرة
        </h2>
        <p className="text-sm leading-relaxed text-zinc-300">
          كل قصة في اللعبة بتبدأ بموقف مصري عادي جدًا — شقة، أسانسير، ميكروباص، كافيه — وبعدين يحصل
          Plot Twist غريب. كل الشخصيات بتتعامل معاه وكأنه شيء طبيعي تمامًا، وانت بس اللي هتحس إن
          حاجة مش مظبوطة. هدفك تكتشف كل النهايات الممكنة، وتلاقي الشخصيات والأماكن اللي بتتقاطع مع
          بعض بين القصص المختلفة.
        </p>
      </section>

      <section className="mb-8 rounded-2xl border border-white/10 bg-card p-6">
        <h2 className="mb-3 flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-zinc-400">
          <HiOutlineColorSwatch /> المحتوى الحالي
        </h2>
        <div className="grid grid-cols-3 gap-3 text-center">
          <div className="rounded-xl bg-card2 p-4">
            <p className="font-display text-2xl font-bold text-accent">{arcList.length}</p>
            <p className="mt-1 text-[11px] text-zinc-500">عوالم قصصية</p>
          </div>
          <div className="rounded-xl bg-card2 p-4">
            <p className="font-display text-2xl font-bold text-accent">{totalScenesCount}</p>
            <p className="mt-1 text-[11px] text-zinc-500">مشهد</p>
          </div>
          <div className="rounded-xl bg-card2 p-4">
            <p className="font-display text-2xl font-bold text-accent">{totalEndingsCount}</p>
            <p className="mt-1 text-[11px] text-zinc-500">نهاية</p>
          </div>
        </div>
        <p className="mt-4 text-xs leading-relaxed text-zinc-500">
          البنية مصممة عشان توسعتها سهلة — كل عالم قصصي هو ملف واحد في <code className="text-accent">src/data</code>{' '}
          بنفس الشكل، فإضافة عوالم زي الجواز، السوبر ماركت، المستشفى، أو المترو تحتاج بس ملف جديد
          وربطه في <code className="text-accent">data/index.js</code>.
        </p>
      </section>

      <section className="rounded-2xl border border-white/10 bg-card p-6">
        <h2 className="mb-3 flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-zinc-400">
          <HiOutlineCode /> اتبنت بـ
        </h2>
        <div className="flex flex-wrap gap-2">
          {['React 19', 'Vite', 'Tailwind CSS', 'Framer Motion', 'React Router', 'React Icons', 'Local Storage'].map(
            (tech) => (
              <span
                key={tech}
                className="rounded-full border border-white/10 bg-card2 px-3 py-1.5 text-xs text-zinc-300"
              >
                {tech}
              </span>
            )
          )}
        </div>
      </section>
    </div>
  )
}
