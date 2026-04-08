import { Link } from 'react-router-dom'
import { FiArrowRight, FiBookOpen, FiCheckCircle, FiTarget, FiTrendingUp } from 'react-icons/fi'
import { useEco } from '../context/EcoContext'
import Hero from '../components/Hero'

function LandingPage() {
  const { topics } = useEco()

  const steps = [
    {
      title: 'Learn the concept',
      detail: 'Read focused theory with practical, easy-to-understand examples.',
      icon: FiBookOpen,
    },
    {
      title: 'Take instant-feedback quiz',
      detail: 'Answer MCQs and get immediate explanation for every response.',
      icon: FiCheckCircle,
    },
    {
      title: 'Unlock rewards',
      detail: 'Gain XP, badges, and leaderboard rank while tracking progress.',
      icon: FiTrendingUp,
    },
  ]

  return (
    <div className="space-y-8 py-6">
      <Hero />

      <section className="glass-panel p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="section-title">How GreenQuest Works</h2>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 sm:text-base">
              Built as a full theory + quiz + gamification learning loop.
            </p>
          </div>
          <Link
            to="/signup"
            className="inline-flex items-center gap-2 rounded-full bg-forest px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700"
          >
            Start Free
            <FiArrowRight />
          </Link>
        </div>

        <div className="mt-5 grid gap-4 md:grid-cols-3">
          {steps.map((step) => (
            <article
              key={step.title}
              className="rounded-3xl border border-emerald-100 bg-white/80 p-5 shadow-card dark:border-emerald-200/10 dark:bg-emerald-950/40"
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-forest to-leaf text-lg text-white">
                <step.icon />
              </div>
              <h3 className="mt-4 font-display text-lg font-bold text-ecoText dark:text-slate-100">
                {step.title}
              </h3>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{step.detail}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="glass-panel p-6 sm:p-8">
        <div className="flex items-center gap-2 text-sm font-semibold text-emerald-900 dark:text-emerald-200">
          <FiTarget />
          Available Topics
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {topics.map((topic) => (
            <article
              key={topic.id}
              className="rounded-2xl border border-emerald-100 bg-white/80 px-4 py-3 text-sm text-slate-700 dark:border-emerald-200/10 dark:bg-emerald-950/40 dark:text-slate-200"
            >
              <p className="font-semibold">{topic.topic}</p>
              <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">{topic.visualTitle}</p>
            </article>
          ))}
        </div>
      </section>
    </div>
  )
}

export default LandingPage
