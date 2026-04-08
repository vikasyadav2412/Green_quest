import { useState } from 'react'
import { FiAward, FiCheckCircle, FiEdit3, FiFlag, FiUser } from 'react-icons/fi'
import { useEco } from '../context/EcoContext'
import ProgressBar from '../components/ProgressBar'

function ProfilePage() {
  const { currentUser, completionPercent, topics, updateProfile } = useEco()
  const [name, setName] = useState(currentUser.name)
  const [feedback, setFeedback] = useState('')
  const [isSaving, setIsSaving] = useState(false)

  const xpCurrent = currentUser.progress.xpInLevel
  const xpMax = xpCurrent + currentUser.progress.xpToNext

  const handleSave = (event) => {
    event.preventDefault()
    setFeedback('')
    setIsSaving(true)

    try {
      updateProfile({ name })
      setFeedback('Profile updated successfully.')
    } catch (saveError) {
      setFeedback(saveError.message || 'Could not update profile.')
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
      <section className="glass-panel p-6 sm:p-8">
        <h1 className="section-title">Profile</h1>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
          Manage account details and review your environmental learning growth.
        </p>

        <form className="mt-6 space-y-4" onSubmit={handleSave}>
          <div>
            <label
              htmlFor="displayName"
              className="mb-1 block text-xs font-bold uppercase tracking-wide text-slate-600 dark:text-slate-300"
            >
              Display Name
            </label>
            <div className="relative">
              <FiUser className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                id="displayName"
                value={name}
                onChange={(event) => setName(event.target.value)}
                className="w-full rounded-2xl border border-emerald-200 bg-white/90 py-3 pl-10 pr-4 text-sm text-slate-800 outline-none transition focus:border-forest dark:border-emerald-200/20 dark:bg-emerald-950/45 dark:text-slate-100"
                required
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold uppercase tracking-wide text-slate-600 dark:text-slate-300">
              Email
            </label>
            <input
              value={currentUser.email}
              readOnly
              className="w-full cursor-not-allowed rounded-2xl border border-slate-200 bg-slate-100 py-3 px-4 text-sm text-slate-600 dark:border-slate-700 dark:bg-slate-900/45 dark:text-slate-300"
            />
          </div>

          <button
            type="submit"
            disabled={isSaving}
            className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold text-white transition ${
              isSaving ? 'cursor-not-allowed bg-slate-400' : 'bg-forest hover:bg-emerald-700'
            }`}
          >
            <FiEdit3 />
            {isSaving ? 'Saving...' : 'Save Profile'}
          </button>
          {feedback ? <p className="text-sm text-slate-700 dark:text-slate-200">{feedback}</p> : null}
        </form>
      </section>

      <aside className="space-y-4">
        <article className="glass-panel p-5">
          <h2 className="font-display text-xl font-bold text-ecoText dark:text-slate-100">
            Learning Summary
          </h2>
          <div className="mt-4 space-y-4">
            <ProgressBar
              label={`Level ${currentUser.progress.level} XP`}
              value={xpCurrent}
              max={xpMax}
              accent="from-forest to-leaf"
              helperText={`${currentUser.progress.xpToNext} XP to next level`}
            />
            <ProgressBar
              label="Course Completion"
              value={completionPercent}
              max={100}
              accent="from-sky to-forest"
            />
          </div>
        </article>

        <article className="glass-panel p-5">
          <h2 className="font-display text-xl font-bold text-ecoText dark:text-slate-100">
            Key Metrics
          </h2>
          <div className="mt-4 grid gap-3">
            <div className="rounded-2xl border border-emerald-100 bg-white/75 p-3 text-sm dark:border-emerald-200/10 dark:bg-emerald-950/45">
              <p className="font-semibold text-slate-600 dark:text-slate-300">Total Points</p>
              <p className="mt-1 text-lg font-bold text-ecoText dark:text-slate-100">
                {currentUser.progress.totalPoints}
              </p>
            </div>
            <div className="rounded-2xl border border-emerald-100 bg-white/75 p-3 text-sm dark:border-emerald-200/10 dark:bg-emerald-950/45">
              <p className="font-semibold text-slate-600 dark:text-slate-300">Completed Lessons</p>
              <p className="mt-1 text-lg font-bold text-ecoText dark:text-slate-100">
                {currentUser.progress.completedTopics.length}/{topics.length}
              </p>
            </div>
            <div className="rounded-2xl border border-emerald-100 bg-white/75 p-3 text-sm dark:border-emerald-200/10 dark:bg-emerald-950/45">
              <p className="font-semibold text-slate-600 dark:text-slate-300">Badges</p>
              <p className="mt-1 text-lg font-bold text-ecoText dark:text-slate-100">
                {currentUser.progress.badges.length}
              </p>
            </div>
            <div className="rounded-2xl border border-emerald-100 bg-white/75 p-3 text-sm dark:border-emerald-200/10 dark:bg-emerald-950/45">
              <p className="font-semibold text-slate-600 dark:text-slate-300">Daily Streak</p>
              <p className="mt-1 text-lg font-bold text-ecoText dark:text-slate-100">
                {currentUser.progress.streakCount} days
              </p>
            </div>
          </div>
        </article>

        <article className="glass-panel p-5">
          <h2 className="font-display text-xl font-bold text-ecoText dark:text-slate-100">
            Recent Achievements
          </h2>
          <div className="mt-3 space-y-2 text-sm text-slate-700 dark:text-slate-200">
            <p className="flex items-center gap-2">
              <FiAward />
              {currentUser.progress.badges.length} badges unlocked
            </p>
            <p className="flex items-center gap-2">
              <FiCheckCircle />
              {currentUser.progress.completedTopics.length} lessons completed
            </p>
            <p className="flex items-center gap-2">
              <FiFlag />
              {currentUser.progress.streakCount}-day login streak
            </p>
          </div>
        </article>
      </aside>
    </div>
  )
}

export default ProfilePage
