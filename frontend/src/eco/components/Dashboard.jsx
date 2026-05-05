import { motion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import { FiAward, FiBookOpen, FiFlag, FiTarget, FiTrendingUp } from 'react-icons/fi'
import { useEco } from '../context/EcoContext'
import { missionProgressPercent } from '../utils/gamification'
import BadgeCard from './BadgeCard'
import DailyQuestionCard from './DailyQuestionCard'
import LessonCard from './LessonCard'
import ProgressBar from './ProgressBar'
import { launchGame } from '../../utils/gameLauncher'

const MotionArticle = motion.article

function Dashboard() {
  const navigate = useNavigate()
  const {
    badgeCatalog,
    completionPercent,
    continueTopicId,
    currentUser,
    isGameUnlocked,
    missionCatalog,
    topics,
    isTopicUnlocked,
  } = useEco()

  const completedTopicSet = new Set(currentUser.progress.completedTopics)
  const badgeSet = new Set(currentUser.progress.badges)

  const xpCurrent = currentUser.progress.xpInLevel
  const xpMax = xpCurrent + currentUser.progress.xpToNext

  const stats = [
    {
      label: 'Total Points',
      value: currentUser.progress.totalPoints,
      icon: FiTrendingUp,
    },
    {
      label: 'Current Level',
      value: currentUser.progress.level,
      icon: FiAward,
    },
    {
      label: 'Daily Streak',
      value: `${currentUser.progress.streakCount} days`,
      icon: FiFlag,
    },
    {
      label: 'Completed Lessons',
      value: `${currentUser.progress.completedTopics.length}/${topics.length}`,
      icon: FiBookOpen,
    },
  ]

  return (
    <div className="space-y-7">
      <DailyQuestionCard />

      <section className="glass-panel p-6 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="pill border border-emerald-200 bg-emerald-50 text-emerald-900 dark:border-emerald-200/20 dark:bg-emerald-900/30 dark:text-emerald-100">
              Welcome back
            </p>
            <h1 className="mt-3 font-display text-3xl font-extrabold text-ecoText dark:text-slate-100 sm:text-4xl">
              {currentUser.name}, keep building your eco impact.
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-slate-600 dark:text-slate-300 sm:text-base">
              Learn one concept, solve one quiz, and keep your streak alive. Each correct answer
              gives XP and unlocks stronger badges.
            </p>
          </div>

          <button
            type="button"
            onClick={() => navigate(`/learn/${continueTopicId}/theory`)}
            className="rounded-full bg-forest px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700"
          >
            Continue Learning
          </button>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {stats.map((stat, index) => (
            <MotionArticle
              key={stat.label}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.08 }}
              className="rounded-3xl border border-emerald-100 bg-white/80 p-4 shadow-card dark:border-emerald-200/10 dark:bg-emerald-950/40"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm font-semibold text-slate-600 dark:text-slate-300">{stat.label}</p>
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-forest to-leaf text-white">
                  <stat.icon />
                </div>
              </div>
              <p className="mt-3 font-display text-2xl font-bold text-ecoText dark:text-slate-100">
                {stat.value}
              </p>
            </MotionArticle>
          ))}
        </div>

        <div className="mt-6 grid gap-4 lg:grid-cols-2">
          <div className="rounded-3xl border border-emerald-100 bg-white/80 p-4 dark:border-emerald-200/10 dark:bg-emerald-950/40">
            <ProgressBar
              label={`Level ${currentUser.progress.level} XP Progress`}
              value={xpCurrent}
              max={xpMax}
              accent="from-forest to-leaf"
              helperText={`${currentUser.progress.xpToNext} XP to next level`}
            />
          </div>
          <div className="rounded-3xl border border-emerald-100 bg-white/80 p-4 dark:border-emerald-200/10 dark:bg-emerald-950/40">
            <ProgressBar
              label="Overall Course Completion"
              value={completionPercent}
              max={100}
              accent="from-sky to-forest"
              helperText={`${currentUser.progress.completedTopics.length} topics completed`}
            />
          </div>
        </div>
      </section>

      <section className="glass-panel p-6 sm:p-8">
        <div className="flex items-center justify-between gap-3">
          <h2 className="section-title">Learning Modules</h2>
          <span className="pill border border-emerald-200 bg-white text-forest dark:border-emerald-200/20 dark:bg-emerald-950/40 dark:text-leaf">
            Theory + Quiz + Rewards
          </span>
        </div>
        <div className="mt-5 grid gap-4 lg:grid-cols-2">
          {topics.map((topic) => {
            const isLocked = !isTopicUnlocked(topic.id)
            const isCompleted = completedTopicSet.has(topic.id)
            const bestScore = currentUser.progress.quizAttempts?.[topic.id]?.scorePercent || 0

            return (
              <LessonCard
                key={topic.id}
                topic={topic}
                isLocked={isLocked}
                isCompleted={isCompleted}
                bestScore={bestScore}
                canPlayGame={isGameUnlocked(topic.id)}
                onOpen={() => navigate(`/learn/${topic.id}/theory`)}
                onPlayGame={() => launchGame(topic.game)}
              />
            )
          })}
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-2">
        <div className="glass-panel p-6">
          <h2 className="section-title">Missions</h2>
          <p className="muted-text mt-2">
            Complete mission targets for bonus XP and faster level progression.
          </p>

          <div className="mt-4 space-y-3">
            {missionCatalog.map((mission) => {
              const missionState = currentUser.progress.missions[mission.id]
              const percent = missionProgressPercent(missionState)

              return (
                <article
                  key={mission.id}
                  className="rounded-2xl border border-emerald-100 bg-white/80 p-4 dark:border-emerald-200/10 dark:bg-emerald-950/45"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <h3 className="text-sm font-semibold text-ecoText dark:text-slate-100">
                        {mission.title}
                      </h3>
                      <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                        {mission.description}
                      </p>
                    </div>
                    <span
                      className={`pill ${
                        missionState?.completed
                          ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-200'
                          : 'bg-sky-100 text-sky-800 dark:bg-sky-900/40 dark:text-sky-200'
                      }`}
                    >
                      +{mission.rewardXp} XP
                    </span>
                  </div>
                  <div className="mt-3">
                    <ProgressBar
                      label={`Progress ${missionState?.current || 0}/${mission.target}`}
                      value={percent}
                      max={100}
                      accent={missionState?.completed ? 'from-leaf to-forest' : 'from-sky to-leaf'}
                    />
                  </div>
                </article>
              )
            })}
          </div>
        </div>

        <div className="glass-panel p-6">
          <h2 className="section-title">Badges Earned</h2>
          <p className="muted-text mt-2">
            Unlock badges as your skills and consistency grow.
          </p>

          <div className="mt-4 grid gap-3">
            {badgeCatalog.map((badge) => (
              <BadgeCard key={badge.id} badge={badge} unlocked={badgeSet.has(badge.id)} />
            ))}
          </div>

          <div className="mt-5 rounded-2xl border border-emerald-100 bg-white/80 p-4 dark:border-emerald-200/10 dark:bg-emerald-950/45">
            <div className="flex items-center gap-2 text-sm font-semibold text-ecoText dark:text-slate-100">
              <FiTarget />
              Current progress snapshot
            </div>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
              {currentUser.progress.badges.length} badges unlocked, {completionPercent}% course
              completion, and level {currentUser.progress.level}.
            </p>
          </div>
        </div>
      </section>
    </div>
  )
}

export default Dashboard
