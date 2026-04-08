import { motion } from 'framer-motion'
import { FiArrowLeft, FiArrowRight, FiBookOpen, FiCheckCircle, FiLock } from 'react-icons/fi'

const MotionSection = motion.section

function TheoryPage({ topic, isLocked, isCompleted, onBack, onNext }) {
  if (isLocked) {
    return (
      <section className="glass-panel p-6 text-center sm:p-10">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-3xl bg-slate-200 text-2xl text-slate-700 dark:bg-slate-700 dark:text-slate-100">
          <FiLock />
        </div>
        <h1 className="mt-5 font-display text-3xl font-bold text-ecoText dark:text-slate-100">
          Lesson Locked
        </h1>
        <p className="mx-auto mt-3 max-w-xl text-sm text-slate-600 dark:text-slate-300 sm:text-base">
          Pass the previous lesson quiz to unlock this topic and continue your learning journey.
        </p>
        <button
          type="button"
          onClick={onBack}
          className="mt-6 inline-flex items-center gap-2 rounded-full bg-forest px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700"
        >
          <FiArrowLeft />
          Back to dashboard
        </button>
      </section>
    )
  }

  return (
    <MotionSection
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="space-y-5"
    >
      <div className="glass-panel p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="pill border border-emerald-200 bg-emerald-50 text-emerald-900 dark:border-emerald-200/20 dark:bg-emerald-900/30 dark:text-emerald-100">
            Theory Module
          </span>
          {isCompleted ? (
            <span className="inline-flex items-center gap-2 rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-200">
              <FiCheckCircle />
              Previously completed
            </span>
          ) : null}
        </div>

        <div className="mt-4 grid gap-6 lg:grid-cols-[1fr_0.9fr]">
          <div>
            <h1 className="font-display text-3xl font-extrabold text-ecoText dark:text-slate-100 sm:text-4xl">
              {topic.topic}
            </h1>
            <p className="mt-3 text-sm leading-7 text-slate-700 dark:text-slate-200 sm:text-base">
              {topic.theory}
            </p>

            <div className="mt-5 space-y-3">
              {topic.bulletPoints.map((point) => (
                <article
                  key={point}
                  className="rounded-2xl border border-emerald-100 bg-white/75 p-3 text-sm text-slate-700 dark:border-emerald-200/10 dark:bg-emerald-950/40 dark:text-slate-200"
                >
                  <div className="flex gap-2">
                    <span className="mt-1 h-2 w-2 rounded-full bg-leaf" />
                    <p>{point}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>

          <aside className="rounded-3xl border border-emerald-100 bg-white/75 p-5 shadow-card dark:border-emerald-200/10 dark:bg-emerald-950/45">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-forest to-leaf text-lg text-white">
              <FiBookOpen />
            </div>
            <h2 className="mt-4 font-display text-xl font-bold text-ecoText dark:text-slate-100">
              {topic.visualTitle}
            </h2>
            <p className="mt-3 text-sm text-slate-600 dark:text-slate-300">
              Quick eco action: {topic.ecoAction}
            </p>

            <div className="mt-5 rounded-2xl border border-sky/30 bg-sky/15 p-4 text-sm text-slate-700 dark:border-sky/40 dark:bg-sky/10 dark:text-slate-200">
              Finish the quiz after this theory section to earn points, unlock the next lesson, and
              keep your streak moving.
            </div>
          </aside>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-white/85 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-emerald-50 dark:border-emerald-200/20 dark:bg-emerald-950/40 dark:text-slate-200 dark:hover:bg-emerald-900/50"
        >
          <FiArrowLeft />
          Dashboard
        </button>

        <button
          type="button"
          onClick={onNext}
          className="inline-flex items-center gap-2 rounded-full bg-forest px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-700"
        >
          Start Quiz
          <FiArrowRight />
        </button>
      </div>
    </MotionSection>
  )
}

export default TheoryPage
