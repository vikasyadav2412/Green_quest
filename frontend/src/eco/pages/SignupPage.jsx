import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { FiUserPlus } from 'react-icons/fi'
import { useEco } from '../context/EcoContext'

function SignupPage() {
  const navigate = useNavigate()
  const { signup } = useEco()
  const [form, setForm] = useState({
    name: '',
    email: '',
    college_name: '',
    grade: '',
    password: '',
    confirmPassword: '',
  })
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')

    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match.')
      return
    }

    setIsSubmitting(true)
    try {
      await signup({
        name: form.name,
        email: form.email,
        college_name: form.college_name,
        grade: form.grade,
        password: form.password,
      })
      navigate('/dashboard')
    } catch (submissionError) {
      setError(submissionError.message || 'Could not create account. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <section className="mx-auto flex min-h-[calc(100vh-140px)] w-full max-w-xl items-center py-8">
      <article className="glass-panel w-full p-6 sm:p-8">
        <div className="text-center">
          <h1 className="font-display text-3xl font-extrabold text-ecoText dark:text-slate-100">
            Create your GreenQuest account
          </h1>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
            Track your progress, earn badges, and climb the leaderboard.
          </p>
        </div>

        <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
          <div>
            <label
              htmlFor="name"
              className="mb-1 block text-xs font-bold uppercase tracking-wide text-slate-600 dark:text-slate-300"
            >
              Full Name
            </label>
            <input
              id="name"
              type="text"
              value={form.name}
              onChange={(event) => setForm((old) => ({ ...old, name: event.target.value }))}
              className="w-full rounded-2xl border border-emerald-200 bg-white/90 px-4 py-3 text-sm text-slate-800 outline-none transition focus:border-forest dark:border-emerald-200/20 dark:bg-emerald-950/45 dark:text-slate-100"
              placeholder="Your name"
              required
            />
          </div>

          <div>
            <label
              htmlFor="email"
              className="mb-1 block text-xs font-bold uppercase tracking-wide text-slate-600 dark:text-slate-300"
            >
              Email
            </label>
            <input
              id="email"
              type="email"
              value={form.email}
              onChange={(event) => setForm((old) => ({ ...old, email: event.target.value }))}
              className="w-full rounded-2xl border border-emerald-200 bg-white/90 px-4 py-3 text-sm text-slate-800 outline-none transition focus:border-forest dark:border-emerald-200/20 dark:bg-emerald-950/45 dark:text-slate-100"
              placeholder="you@example.com"
              required
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="college"
                className="mb-1 block text-xs font-bold uppercase tracking-wide text-slate-600 dark:text-slate-300"
              >
                College
              </label>
              <input
                id="college"
                type="text"
                value={form.college_name}
                onChange={(event) =>
                  setForm((old) => ({ ...old, college_name: event.target.value }))
                }
                className="w-full rounded-2xl border border-emerald-200 bg-white/90 px-4 py-3 text-sm text-slate-800 outline-none transition focus:border-forest dark:border-emerald-200/20 dark:bg-emerald-950/45 dark:text-slate-100"
                placeholder="College name"
                required
              />
            </div>

            <div>
              <label
                htmlFor="grade"
                className="mb-1 block text-xs font-bold uppercase tracking-wide text-slate-600 dark:text-slate-300"
              >
                Grade
              </label>
              <input
                id="grade"
                type="text"
                value={form.grade}
                onChange={(event) => setForm((old) => ({ ...old, grade: event.target.value }))}
                className="w-full rounded-2xl border border-emerald-200 bg-white/90 px-4 py-3 text-sm text-slate-800 outline-none transition focus:border-forest dark:border-emerald-200/20 dark:bg-emerald-950/45 dark:text-slate-100"
                placeholder="Year or class"
                required
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="password"
                className="mb-1 block text-xs font-bold uppercase tracking-wide text-slate-600 dark:text-slate-300"
              >
                Password
              </label>
              <input
                id="password"
                type="password"
                value={form.password}
                onChange={(event) =>
                  setForm((old) => ({ ...old, password: event.target.value }))
                }
                className="w-full rounded-2xl border border-emerald-200 bg-white/90 px-4 py-3 text-sm text-slate-800 outline-none transition focus:border-forest dark:border-emerald-200/20 dark:bg-emerald-950/45 dark:text-slate-100"
                placeholder="Minimum 6 chars"
                minLength={6}
                required
              />
            </div>

            <div>
              <label
                htmlFor="confirmPassword"
                className="mb-1 block text-xs font-bold uppercase tracking-wide text-slate-600 dark:text-slate-300"
              >
                Confirm Password
              </label>
              <input
                id="confirmPassword"
                type="password"
                value={form.confirmPassword}
                onChange={(event) =>
                  setForm((old) => ({ ...old, confirmPassword: event.target.value }))
                }
                className="w-full rounded-2xl border border-emerald-200 bg-white/90 px-4 py-3 text-sm text-slate-800 outline-none transition focus:border-forest dark:border-emerald-200/20 dark:bg-emerald-950/45 dark:text-slate-100"
                placeholder="Repeat password"
                required
              />
            </div>
          </div>

          {error ? (
            <p className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-500/30 dark:bg-rose-900/20 dark:text-rose-200">
              {error}
            </p>
          ) : null}

          <button
            type="submit"
            disabled={isSubmitting}
            className={`inline-flex w-full items-center justify-center gap-2 rounded-full px-4 py-3 text-sm font-semibold text-white transition ${
              isSubmitting ? 'cursor-not-allowed bg-slate-400' : 'bg-forest hover:bg-emerald-700'
            }`}
          >
            <FiUserPlus />
            {isSubmitting ? 'Creating account...' : 'Create account'}
          </button>
        </form>

        <p className="mt-4 text-center text-sm text-slate-600 dark:text-slate-300">
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-forest hover:text-emerald-700 dark:text-leaf">
            Login
          </Link>
        </p>
      </article>
    </section>
  )
}

export default SignupPage
