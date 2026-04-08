import { useEffect, useState } from 'react'
import Confetti from 'react-confetti'
import { motion } from 'framer-motion'
import {
  FiArrowLeft,
  FiArrowRight,
  FiAward,
  FiCheckCircle,
  FiPlayCircle,
  FiRefreshCw,
  FiStar,
  FiTarget,
  FiXCircle,
} from 'react-icons/fi'

const MotionDiv = motion.div

function ResultPage({
  result,
  topic,
  badgeCatalog,
  missionCatalog,
  onRetry,
  onPlayGame,
  onNext,
  onBackDashboard,
}) {
  const [windowSize, setWindowSize] = useState({ width: 0, height: 0 })

  useEffect(() => {
    const handleResize = () => {
      setWindowSize({ width: window.innerWidth, height: window.innerHeight })
    }

    handleResize()
    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  const unlockedBadges = badgeCatalog.filter((badge) => result.newBadgeIds.includes(badge.id))
  const unlockedMissions = missionCatalog.filter((mission) =>
    result.unlockedMissionIds.includes(mission.id),
  )

  return (
    <section className="space-y-5">
      {result.passed ? (
        <Confetti
          width={windowSize.width}
          height={windowSize.height}
          numberOfPieces={220}
          recycle={false}
        />
      ) : null}

      <MotionDiv
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="glass-panel p-6 sm:p-8"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span
              className={`pill ${
                result.passed
                  ? 'bg-emerald-100 text-emerald-900 dark:bg-emerald-900/40 dark:text-emerald-200'
                  : 'bg-rose-100 text-rose-900 dark:bg-rose-900/40 dark:text-rose-200'
              }`}
            >
              {result.passed ? 'Quiz Passed' : 'Quiz Not Passed'}
            </span>
            <h1 className="mt-3 font-display text-3xl font-extrabold text-ecoText dark:text-slate-100 sm:text-4xl">
              {topic.topic} Results
            </h1>
          </div>

          <div className="flex items-center gap-2 rounded-2xl border border-emerald-200 bg-white/80 px-4 py-2 text-sm font-semibold text-ecoText dark:border-emerald-200/20 dark:bg-emerald-950/40 dark:text-slate-100">
            {result.passed ? <FiCheckCircle className="text-emerald-600" /> : <FiXCircle className="text-rose-500" />}
            Score {result.scorePercent}%
          </div>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <article className="rounded-2xl border border-emerald-100 bg-white/80 p-4 dark:border-emerald-200/10 dark:bg-emerald-950/40">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-300">
              Correct Answers
            </p>
            <p className="mt-2 font-display text-2xl font-bold text-ecoText dark:text-slate-100">
              {result.correctCount}/{result.totalQuestions}
            </p>
          </article>
          <article className="rounded-2xl border border-emerald-100 bg-white/80 p-4 dark:border-emerald-200/10 dark:bg-emerald-950/40">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-300">
              Points Earned
            </p>
            <p className="mt-2 font-display text-2xl font-bold text-ecoText dark:text-slate-100">
              +{result.pointsEarned}
            </p>
          </article>
          <article className="rounded-2xl border border-emerald-100 bg-white/80 p-4 dark:border-emerald-200/10 dark:bg-emerald-950/40">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-300">
              Bonus XP
            </p>
            <p className="mt-2 font-display text-2xl font-bold text-ecoText dark:text-slate-100">
              +{result.bonusXp}
            </p>
          </article>
          <article className="rounded-2xl border border-emerald-100 bg-white/80 p-4 dark:border-emerald-200/10 dark:bg-emerald-950/40">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-300">
              Current Level
            </p>
            <p className="mt-2 font-display text-2xl font-bold text-ecoText dark:text-slate-100">
              {result.currentLevel}
            </p>
          </article>
        </div>

        {result.leveledUp ? (
          <div className="mt-5 rounded-2xl border border-leaf/40 bg-leaf/20 p-4 text-sm font-semibold text-emerald-950 dark:border-leaf/40 dark:bg-leaf/20 dark:text-emerald-100">
            Level up achieved. Your eco level is now {result.currentLevel}.
          </div>
        ) : null}
      </MotionDiv>

      {unlockedBadges.length || unlockedMissions.length ? (
        <div className="grid gap-4 lg:grid-cols-2">
          <article className="glass-panel p-5">
            <div className="flex items-center gap-2 text-sm font-semibold text-ecoText dark:text-slate-100">
              <FiAward />
              Newly unlocked badges
            </div>
            {unlockedBadges.length ? (
              <ul className="mt-3 space-y-2 text-sm text-slate-700 dark:text-slate-200">
                {unlockedBadges.map((badge) => (
                  <li
                    key={badge.id}
                    className="rounded-xl border border-emerald-100 bg-white/80 px-3 py-2 dark:border-emerald-200/10 dark:bg-emerald-950/40"
                  >
                    <span className="font-semibold">{badge.name}</span>: {badge.description}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-3 text-sm text-slate-600 dark:text-slate-300">
                No new badge unlocked this attempt.
              </p>
            )}
          </article>

          <article className="glass-panel p-5">
            <div className="flex items-center gap-2 text-sm font-semibold text-ecoText dark:text-slate-100">
              <FiTarget />
              Mission updates
            </div>
            {unlockedMissions.length ? (
              <ul className="mt-3 space-y-2 text-sm text-slate-700 dark:text-slate-200">
                {unlockedMissions.map((mission) => (
                  <li
                    key={mission.id}
                    className="rounded-xl border border-sky/30 bg-sky/15 px-3 py-2 dark:border-sky/40 dark:bg-sky/10"
                  >
                    <span className="font-semibold">{mission.title}</span> completed (+{mission.rewardXp} XP)
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-3 text-sm text-slate-600 dark:text-slate-300">
                Keep going. Mission rewards unlock as targets are reached.
              </p>
            )}
          </article>
        </div>
      ) : null}

      <article className="glass-panel p-6">
        <div className="flex items-center gap-2 text-sm font-semibold text-ecoText dark:text-slate-100">
          <FiStar />
          Question-by-question feedback
        </div>
        <div className="mt-4 space-y-3">
          {result.questionResults.map((item, index) => {
            const selectedAnswer =
              item.selectedIndex >= 0 ? item.options[item.selectedIndex] : 'No selection'
            const correctAnswer = item.options[item.correctIndex]

            return (
              <article
                key={`${item.question}-${index}`}
                className={`rounded-2xl border p-4 ${
                  item.isCorrect
                    ? 'border-emerald-200 bg-emerald-50 dark:border-emerald-500/30 dark:bg-emerald-900/25'
                    : 'border-rose-200 bg-rose-50 dark:border-rose-500/30 dark:bg-rose-900/25'
                }`}
              >
                <p className="text-sm font-semibold text-ecoText dark:text-slate-100">
                  Q{index + 1}. {item.question}
                </p>
                <p className="mt-2 text-sm text-slate-700 dark:text-slate-200">
                  Your answer: <span className="font-semibold">{selectedAnswer}</span>
                </p>
                {!item.isCorrect ? (
                  <p className="mt-1 text-sm text-slate-700 dark:text-slate-200">
                    Correct answer: <span className="font-semibold">{correctAnswer}</span>
                  </p>
                ) : null}
                <p className="mt-2 text-xs text-slate-600 dark:text-slate-300">{item.explanation}</p>
              </article>
            )
          })}
        </div>
      </article>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBackDashboard}
          className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-white/85 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-emerald-50 dark:border-emerald-200/20 dark:bg-emerald-950/40 dark:text-slate-200 dark:hover:bg-emerald-900/50"
        >
          <FiArrowLeft />
          Back to Dashboard
        </button>

        <div className="flex flex-wrap items-center gap-3">
          {result.passed && result.gameUnlocked ? (
            <button
              type="button"
              onClick={onPlayGame}
              className="inline-flex items-center gap-2 rounded-full bg-sky px-5 py-2.5 text-sm font-semibold text-slate-900 transition hover:bg-sky-300"
            >
              <FiPlayCircle />
              Play Mini Game
            </button>
          ) : null}
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-white/85 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-emerald-50 dark:border-emerald-200/20 dark:bg-emerald-950/40 dark:text-slate-200 dark:hover:bg-emerald-900/50"
          >
            <FiRefreshCw />
            Retry Quiz
          </button>

          {result.passed && result.nextTopicId ? (
            <button
              type="button"
              onClick={onNext}
              className="inline-flex items-center gap-2 rounded-full bg-forest px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-700"
            >
              Next Lesson
              <FiArrowRight />
            </button>
          ) : null}
        </div>
      </div>
    </section>
  )
}

export default ResultPage
