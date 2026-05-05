import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { FiLogIn } from 'react-icons/fi'
import { useEco } from '../context/EcoContext'

function LoginPage() {
  const navigate = useNavigate()
  const { login } = useEco()
  const [form, setForm] = useState({ email: '', password: '' })
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    setIsSubmitting(true)

    try {
      await login(form)
      navigate('/dashboard')
    } catch (submissionError) {
      setError(submissionError.message || 'Could not sign in. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <section className="mx-auto flex min-h-[calc(100vh-140px)] w-full max-w-xl items-center py-8">
      <article className="glass-panel w-full p-6 sm:p-8">
        <div className="text-center">
          <h1 className="font-display text-3xl font-extrabold text-ecoText dark:text-slate-100">
            Login to GreenQuest
          </h1>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
            Continue your environmental learning streak.
          </p>
        </div>

        <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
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
              onChange={(event) => setForm((old) => ({ ...old, password: event.target.value }))}
              className="w-full rounded-2xl border border-emerald-200 bg-white/90 px-4 py-3 text-sm text-slate-800 outline-none transition focus:border-forest dark:border-emerald-200/20 dark:bg-emerald-950/45 dark:text-slate-100"
              placeholder="Enter your password"
              required
            />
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
            <FiLogIn />
            {isSubmitting ? 'Signing in...' : 'Login'}
          </button>
        </form>

        <p className="mt-4 text-center text-sm text-slate-600 dark:text-slate-300">
          New to GreenQuest?{' '}
          <Link to="/signup" className="font-semibold text-forest hover:text-emerald-700 dark:text-leaf">
            Create account
          </Link>
        </p>
      </article>
    </section>
  )
}

export default LoginPage
