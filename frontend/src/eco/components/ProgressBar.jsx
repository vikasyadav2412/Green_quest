import { motion } from 'framer-motion'

const MotionDiv = motion.div

function ProgressBar({ label, value, max = 100, accent = 'from-forest to-leaf', helperText }) {
  const safeMax = max <= 0 ? 100 : max
  const safeValue = Math.min(safeMax, Math.max(0, value))
  const percent = Math.round((safeValue / safeMax) * 100)

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-semibold text-slate-700 dark:text-slate-100">{label}</p>
        <p className="text-xs font-semibold text-slate-600 dark:text-slate-300">{percent}%</p>
      </div>
      <div className="relative h-3 overflow-hidden rounded-full bg-emerald-100 dark:bg-emerald-900/50">
        <MotionDiv
          initial={{ width: 0 }}
          animate={{ width: `${percent}%` }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
          className={`h-full rounded-full bg-gradient-to-r ${accent}`}
        />
      </div>
      {helperText ? <p className="text-xs text-slate-500 dark:text-slate-300">{helperText}</p> : null}
    </div>
  )
}

export default ProgressBar
