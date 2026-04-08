import { FiAward, FiDownload, FiShield, FiStar, FiTarget } from 'react-icons/fi'
import { useEco } from '../context/EcoContext'

const iconMap = {
  'eco-starter': FiTarget,
  'eco-champion': FiShield,
  'quiz-master': FiStar,
}

function BadgeCard({ badge, unlocked }) {
  const { currentUser } = useEco()
  const Icon = iconMap[badge.id] || FiAward

  const downloadBadge = () => {
    const canvas = document.createElement('canvas')
    canvas.width = 1200
    canvas.height = 720
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    ctx.fillStyle = '#F5F7F4'
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    const gradient = ctx.createLinearGradient(0, 0, canvas.width, canvas.height)
    gradient.addColorStop(0, '#2E7D32')
    gradient.addColorStop(1, '#66BB6A')
    ctx.fillStyle = gradient
    ctx.fillRect(40, 40, canvas.width - 80, canvas.height - 80)

    ctx.fillStyle = '#ffffff'
    ctx.font = '700 54px Sora, sans-serif'
    ctx.fillText('GreenQuest Edu', 120, 170)
    ctx.font = '600 44px Sora, sans-serif'
    ctx.fillText('Achievement Badge', 120, 245)

    ctx.font = '700 62px Sora, sans-serif'
    ctx.fillText(badge.name, 120, 370)

    ctx.font = '500 34px Manrope, sans-serif'
    ctx.fillText(`Awarded to: ${currentUser.name}`, 120, 450)
    ctx.fillText(`Date: ${new Date().toLocaleDateString()}`, 120, 510)

    const link = document.createElement('a')
    link.href = canvas.toDataURL('image/png')
    link.download = `${badge.id}-${currentUser.name.replace(/\s+/g, '-').toLowerCase()}.png`
    link.click()
  }

  return (
    <article
      className={`rounded-3xl border p-4 transition ${
        unlocked
          ? 'border-emerald-200 bg-white/80 shadow-card dark:border-emerald-200/30 dark:bg-emerald-950/40'
          : 'border-slate-200 bg-slate-100/80 dark:border-slate-700 dark:bg-slate-900/50'
      }`}
    >
      <div className="flex items-center gap-3">
        <div
          className={`flex h-10 w-10 items-center justify-center rounded-2xl text-lg ${
            unlocked
              ? 'bg-gradient-to-br from-forest to-leaf text-white'
              : 'bg-slate-300 text-slate-600 dark:bg-slate-700 dark:text-slate-300'
          }`}
        >
          <Icon />
        </div>
        <div>
          <h4
            className={`font-display text-sm font-semibold ${
              unlocked ? 'text-ecoText dark:text-slate-100' : 'text-slate-500 dark:text-slate-300'
            }`}
          >
            {badge.name}
          </h4>
          <p className="text-xs text-slate-600 dark:text-slate-300">{badge.description}</p>
        </div>
      </div>
      {unlocked ? (
        <button
          type="button"
          onClick={downloadBadge}
          className="mt-3 inline-flex items-center gap-2 rounded-full border border-emerald-300 bg-white px-3 py-1.5 text-xs font-semibold text-forest transition hover:bg-emerald-50 dark:border-emerald-200/20 dark:bg-emerald-950/40 dark:text-emerald-100 dark:hover:bg-emerald-900/50"
        >
          <FiDownload />
          Download PNG
        </button>
      ) : null}
    </article>
  )
}

export default BadgeCard
