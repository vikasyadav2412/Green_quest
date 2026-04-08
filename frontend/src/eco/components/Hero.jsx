import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { FiArrowRight, FiBookOpen, FiTarget, FiTrendingUp } from 'react-icons/fi'

const MotionDiv = motion.div
const MotionH1 = motion.h1
const MotionP = motion.p
const MotionArticle = motion.article

const stats = [
  { label: 'Learning tracks', value: '5', icon: FiBookOpen },
  { label: 'Gamified missions', value: '2+', icon: FiTarget },
  { label: 'XP per correct answer', value: '+10', icon: FiTrendingUp },
]

function Hero() {
  return (
    <section className="relative overflow-hidden rounded-[2rem] border border-emerald-100/60 bg-eco-hero px-6 py-12 shadow-soft dark:border-emerald-200/10 dark:bg-eco-dark sm:px-10">
      <div className="pointer-events-none absolute -right-14 top-4 h-44 w-44 rounded-full bg-sky/30 blur-3xl" />
      <div className="pointer-events-none absolute -left-10 bottom-0 h-36 w-36 rounded-full bg-leaf/30 blur-3xl" />

      <div className="relative z-10 grid gap-8 lg:grid-cols-[1.2fr_0.8fr] lg:items-center">
        <div>
          <MotionDiv
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="pill border border-emerald-200 bg-white/70 text-forest dark:border-emerald-200/20 dark:bg-emerald-950/50 dark:text-leaf"
          >
            Eco Premium Learning Experience
          </MotionDiv>

          <MotionH1
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1, duration: 0.45 }}
            className="mt-4 max-w-3xl font-display text-4xl font-extrabold tracking-tight text-ecoText dark:text-slate-100 sm:text-5xl"
          >
            Learn, quiz, and level up with environmental missions that feel like a game.
          </MotionH1>

          <MotionP
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.45 }}
            className="mt-5 max-w-2xl text-base text-slate-700 dark:text-slate-200 sm:text-lg"
          >
            GreenQuest combines bite-sized theory, instant-feedback quizzes, and reward mechanics to
            turn environmental education into a daily habit.
          </MotionP>

          <MotionDiv
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.45 }}
            className="mt-8 flex flex-wrap items-center gap-3"
          >
            <Link
              to="/signup"
              className="inline-flex items-center gap-2 rounded-full bg-forest px-6 py-3 text-sm font-semibold text-white shadow-soft transition hover:bg-emerald-700"
            >
              Start your journey
              <FiArrowRight />
            </Link>
            <Link
              to="/login"
              className="inline-flex items-center gap-2 rounded-full border border-emerald-300 bg-white/70 px-6 py-3 text-sm font-semibold text-emerald-900 transition hover:bg-emerald-50 dark:border-emerald-200/30 dark:bg-emerald-950/40 dark:text-emerald-100 dark:hover:bg-emerald-900/50"
            >
              Continue learning
            </Link>
          </MotionDiv>
        </div>

        <div className="grid gap-3">
          {stats.map((stat, index) => (
            <MotionArticle
              key={stat.label}
              initial={{ opacity: 0, x: 18 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.12 * index, duration: 0.4 }}
              className="glass-panel flex items-center justify-between px-5 py-4"
            >
              <div>
                <p className="text-2xl font-extrabold text-forest dark:text-leaf">{stat.value}</p>
                <p className="text-sm text-slate-600 dark:text-slate-300">{stat.label}</p>
              </div>
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-forest to-leaf text-lg text-white">
                  <stat.icon />
                </div>
            </MotionArticle>
          ))}
        </div>
      </div>
    </section>
  )
}

export default Hero
