import { motion } from 'framer-motion'
import { useEffect, useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import {
  FiAward,
  FiBarChart2,
  FiBookOpen,
  FiHome,
  FiLogOut,
  FiMoon,
  FiSun,
  FiUser,
} from 'react-icons/fi'
import { useEco } from '../context/EcoContext'

const MotionHeader = motion.header

const navItems = [
  { to: '/dashboard', label: 'Dashboard', icon: FiHome },
  { to: '/lessons', label: 'Lessons', icon: FiBookOpen },
  { to: '/leaderboard', label: 'Leaderboard', icon: FiBarChart2 },
  { to: '/profile', label: 'Profile', icon: FiUser },
]

const getNavClasses = ({ isActive }) =>
  `inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition ${
    isActive
      ? 'bg-forest text-white shadow-glow'
      : 'text-slate-700 hover:bg-emerald-100/80 dark:text-slate-200 dark:hover:bg-emerald-900/35'
  }`

function Navbar() {
  const { currentUser, logout, theme, toggleTheme } = useEco()
  const navigate = useNavigate()
  const [isOnline, setIsOnline] = useState(navigator.onLine)

  useEffect(() => {
    const handleOnline = () => setIsOnline(true)
    const handleOffline = () => setIsOnline(false)
    window.addEventListener('online', handleOnline)
    window.addEventListener('offline', handleOffline)
    return () => {
      window.removeEventListener('online', handleOnline)
      window.removeEventListener('offline', handleOffline)
    }
  }, [])

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  if (!currentUser) {
    return (
      <header className="sticky top-0 z-30 border-b border-emerald-100/80 bg-white/80 backdrop-blur-md dark:border-emerald-200/10 dark:bg-emerald-950/70">
        <div className="mx-auto flex w-full max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <Link to="/" className="flex items-center gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-forest text-xl text-white shadow-soft">
              <FiAward />
            </div>
            <div>
              <p className="font-display text-lg font-bold text-forest dark:text-leaf">
                GreenQuest Edu
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-300">
                Gamified environmental learning
              </p>
            </div>
          </Link>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={toggleTheme}
              className="rounded-full border border-emerald-200 bg-white p-2 text-slate-700 transition hover:bg-emerald-100 dark:border-emerald-200/30 dark:bg-emerald-900/50 dark:text-slate-100 dark:hover:bg-emerald-900"
              aria-label="Toggle theme"
            >
              {theme === 'dark' ? <FiSun /> : <FiMoon />}
            </button>
            <Link
              to="/login"
              className="rounded-full border border-emerald-200 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-forest hover:text-forest dark:border-emerald-200/40 dark:text-slate-100 dark:hover:border-leaf dark:hover:text-leaf"
            >
              Login
            </Link>
            <Link
              to="/signup"
              className="rounded-full bg-forest px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-700"
            >
              Create account
            </Link>
          </div>
        </div>
      </header>
    )
  }

  return (
    <MotionHeader
      initial={{ y: -32, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.4 }}
      className="sticky top-0 z-30 border-b border-emerald-100/90 bg-white/80 backdrop-blur-xl dark:border-emerald-200/10 dark:bg-emerald-950/70"
    >
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-3 px-4 py-3 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between">
          <Link to="/dashboard" className="flex items-center gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-forest to-leaf text-lg text-white shadow-soft">
              <FiAward />
            </div>
            <div>
              <p className="font-display text-lg font-bold text-forest dark:text-leaf">GreenQuest</p>
              <p className="text-xs text-slate-500 dark:text-slate-300">
                Level {currentUser.progress.level} Explorer
              </p>
            </div>
          </Link>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleTheme}
              className="rounded-full border border-emerald-200 bg-white p-2 text-slate-700 transition hover:bg-emerald-100 dark:border-emerald-200/30 dark:bg-emerald-900/50 dark:text-slate-100 dark:hover:bg-emerald-900"
              aria-label="Toggle theme"
            >
              {theme === 'dark' ? <FiSun /> : <FiMoon />}
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-2 rounded-full bg-emerald-950 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-900 dark:bg-emerald-800 dark:hover:bg-emerald-700"
            >
              <FiLogOut />
              Logout
            </button>
          </div>
        </div>

        <nav className="flex flex-wrap items-center gap-2">
          {navItems.map((item) => (
            <NavLink key={item.to} to={item.to} className={getNavClasses}>
              <item.icon />
              {item.label}
            </NavLink>
          ))}
          <div className="ml-auto rounded-full bg-emerald-100/80 px-4 py-2 text-sm font-semibold text-emerald-900 dark:bg-emerald-900/50 dark:text-emerald-100">
            {currentUser.name}
          </div>
          <div
            className={`rounded-full px-3 py-2 text-xs font-semibold ${
              isOnline
                ? 'bg-sky-100 text-sky-900 dark:bg-sky-900/40 dark:text-sky-200'
                : 'bg-amber-100 text-amber-900 dark:bg-amber-900/40 dark:text-amber-200'
            }`}
          >
            {isOnline ? 'Online' : 'Offline mode'}
          </div>
        </nav>
      </div>
    </MotionHeader>
  )
}

export default Navbar
