import { motion } from 'framer-motion'
import {
  FiArrowRight,
  FiCheckCircle,
  FiCloudDrizzle,
  FiFeather,
  FiGlobe,
  FiLock,
  FiPlayCircle,
  FiRefreshCw,
  FiShield,
  FiTrash2,
} from 'react-icons/fi'

const MotionArticle = motion.article

const iconMap = {
  'climate-change': FiCloudDrizzle,
  pollution: FiTrash2,
  recycling: FiRefreshCw,
  'wildlife-conservation': FiShield,
  'sustainable-living': FiFeather,
}

function LessonCard({ topic, isLocked, isCompleted, bestScore, canPlayGame, onOpen, onPlayGame }) {
  const Icon = iconMap[topic.id] || FiGlobe

  const statusLabel = isLocked ? 'Locked' : isCompleted ? 'Completed' : 'In Progress'
  const statusClasses = isLocked
    ? 'bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-slate-100'
    : isCompleted
      ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/70 dark:text-emerald-200'
      : 'bg-sky-100 text-sky-900 dark:bg-sky-900/50 dark:text-sky-200'

  return (
    <MotionArticle
      whileHover={{ y: -4 }}
      transition={{ duration: 0.22 }}
      className={`glass-panel relative h-full overflow-hidden p-5 ${
        isLocked ? 'opacity-75' : ''
      }`}
    >
      <div className="absolute -right-9 -top-9 h-28 w-28 rounded-full bg-gradient-to-br from-leaf/40 to-sky/40 blur-2xl" />

      <div className="relative z-10 flex h-full flex-col">
        <div className="flex items-start justify-between gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-forest to-leaf text-xl text-white">
            <Icon />
          </div>
          <span className={`pill ${statusClasses}`}>{statusLabel}</span>
        </div>

        <h3 className="mt-4 font-display text-xl font-bold text-ecoText dark:text-slate-100">
          {topic.topic}
        </h3>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{topic.visualTitle}</p>
        <p className="mt-3 text-sm leading-6 text-slate-700 dark:text-slate-200">{topic.theory}</p>

        <div className="mt-4 rounded-2xl border border-emerald-100 bg-white/70 px-3 py-2 text-sm font-semibold text-slate-700 dark:border-emerald-200/10 dark:bg-emerald-950/40 dark:text-slate-200">
          Best quiz score: {bestScore ?? 0}%
        </div>

        <button
          type="button"
          onClick={onOpen}
          disabled={isLocked}
          className={`mt-5 inline-flex items-center justify-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition ${
            isLocked
              ? 'cursor-not-allowed bg-slate-300 text-slate-700 dark:bg-slate-700 dark:text-slate-300'
              : isCompleted
                ? 'bg-emerald-700 text-white hover:bg-emerald-800'
                : 'bg-forest text-white hover:bg-emerald-700'
          }`}
        >
          {isLocked ? (
            <>
              <FiLock />
              Unlock previous lesson
            </>
          ) : isCompleted ? (
            <>
              <FiCheckCircle />
              Review lesson
            </>
          ) : (
            <>
              <FiPlayCircle />
              Start lesson
            </>
          )}
          {!isLocked ? <FiArrowRight /> : null}
        </button>

        {!isLocked && canPlayGame ? (
          <button
            type="button"
            onClick={onPlayGame}
            className="mt-2 inline-flex items-center justify-center gap-2 rounded-full bg-sky px-4 py-2 text-sm font-semibold text-slate-900 transition hover:bg-sky-300"
          >
            <FiPlayCircle />
            Play Mini Game
          </button>
        ) : null}
      </div>
    </MotionArticle>
  )
}

export default LessonCard
