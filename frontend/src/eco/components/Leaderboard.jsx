import { motion } from 'framer-motion'
import { FiAward, FiFlag, FiTarget, FiTrendingUp } from 'react-icons/fi'

const MotionArticle = motion.article

const topRankStyles = {
  1: 'from-amber-300 to-yellow-500 text-amber-950',
  2: 'from-slate-200 to-slate-400 text-slate-900',
  3: 'from-orange-200 to-orange-400 text-orange-950',
}

function fmt(n) {
  const v = Number(n)
  return Number.isFinite(v) ? v.toLocaleString() : '0'
}

function Leaderboard({ entries, currentUserId }) {
  const safeEntries = Array.isArray(entries) ? entries : []
  const topEntries = safeEntries.slice(0, 3)

  return (
    <div className="space-y-6">
      <section className="glass-panel p-6 sm:p-8">
        <h1 className="section-title">Leaderboard</h1>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 sm:text-base">
          Rank is calculated using total points, completed lessons, and streak consistency.
        </p>

        <div className="mt-6 grid gap-4 lg:grid-cols-3">
          {topEntries.map((entry) => (
            <MotionArticle
              key={entry.id}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.32 }}
              className={`rounded-3xl bg-gradient-to-br p-5 shadow-card ${
                topRankStyles[entry.rank] || 'from-emerald-100 to-emerald-200 text-emerald-950'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold uppercase tracking-wide">Rank #{entry.rank}</span>
                <FiAward />
              </div>
              <h2 className="mt-4 font-display text-2xl font-black">{entry.name || 'Student'}</h2>
              <div className="mt-4 space-y-1 text-sm font-semibold">
                <p className="flex items-center gap-2">
                  <FiTrendingUp />
                  {fmt(entry.totalPoints)} points
                </p>
                <p className="flex items-center gap-2">
                  <FiTarget />
                  Level {fmt(entry.level)}
                </p>
                <p className="flex items-center gap-2">
                  <FiFlag />
                  {fmt(entry.streakCount)} day streak
                </p>
              </div>
            </MotionArticle>
          ))}
        </div>
      </section>

      <section className="glass-panel overflow-hidden">
        <div className="border-b border-emerald-100 px-6 py-4 dark:border-emerald-200/10">
          <h2 className="font-display text-xl font-bold text-ecoText dark:text-slate-100">
            Full Rankings
          </h2>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full border-collapse">
            <thead className="bg-emerald-50/80 dark:bg-emerald-950/40">
              <tr className="text-left text-xs font-bold uppercase tracking-wide text-slate-600 dark:text-slate-300">
                <th className="px-6 py-3">Rank</th>
                <th className="px-6 py-3">Explorer</th>
                <th className="px-6 py-3">Level</th>
                <th className="px-6 py-3">Points</th>
                <th className="px-6 py-3">Completed</th>
                <th className="px-6 py-3">Streak</th>
              </tr>
            </thead>
            <tbody>
              {safeEntries.length ? (
                safeEntries.map((entry) => {
                  const isCurrentUser =
                    currentUserId && String(entry.id) === String(currentUserId)

                  return (
                    <tr
                      key={`${entry.rank}-${entry.id}`}
                      className={`border-b border-emerald-100 text-sm text-slate-700 dark:border-emerald-200/10 dark:text-slate-200 ${
                        isCurrentUser ? 'bg-sky/15 dark:bg-sky/10' : ''
                      }`}
                    >
                      <td className="px-6 py-4 font-bold">#{entry.rank}</td>
                      <td className="px-6 py-4 font-semibold">
                        {entry.name}
                        {isCurrentUser ? (
                          <span className="ml-2 rounded-full bg-sky/20 px-2 py-1 text-xs font-semibold text-sky-900 dark:text-sky-200">
                            You
                          </span>
                        ) : null}
                      </td>
                      <td className="px-6 py-4">{fmt(entry.level)}</td>
                      <td className="px-6 py-4">{fmt(entry.totalPoints)}</td>
                      <td className="px-6 py-4">{fmt(entry.completedTopics)}</td>
                      <td className="px-6 py-4">{fmt(entry.streakCount)}</td>
                    </tr>
                  )
                })
              ) : (
                <tr>
                  <td
                    className="px-6 py-8 text-center text-sm text-slate-600 dark:text-slate-300"
                    colSpan={6}
                  >
                    No users on leaderboard yet. Complete a quiz to appear in rankings.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}

export default Leaderboard
