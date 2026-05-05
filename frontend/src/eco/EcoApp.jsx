import { Navigate, Outlet, Route, Routes } from 'react-router-dom'
import { motion } from 'framer-motion'
import Navbar from './components/Navbar'
import AiTutorWidget from './components/AiTutorWidget'
import { useEco } from './context/EcoContext'
import DashboardPage from './pages/DashboardPage'
import GameRoutePage from './pages/GameRoutePage'
import LandingPage from './pages/LandingPage'
import LeaderboardPage from './pages/LeaderboardPage'
import LessonsPage from './pages/LessonsPage'
import LoginPage from './pages/LoginPage'
import ProfilePage from './pages/ProfilePage'
import QuizRoutePage from './pages/QuizRoutePage'
import ResultRoutePage from './pages/ResultRoutePage'
import SignupPage from './pages/SignupPage'
import TheoryRoutePage from './pages/TheoryRoutePage'
import StandaloneGamePage from './pages/StandaloneGamePage'

const MotionMain = motion.main

function ProtectedRoute({ children }) {
  const { authReady, currentUser } = useEco()
  if (!authReady) {
    return (
      <div className="flex min-h-screen items-center justify-center text-sm font-semibold text-slate-600 dark:text-slate-200">
        Loading GreenQuest...
      </div>
    )
  }
  return currentUser ? children : <Navigate to="/login" replace />
}

function PublicOnlyRoute({ children }) {
  const { authReady, currentUser } = useEco()
  if (!authReady) {
    return (
      <div className="flex min-h-screen items-center justify-center text-sm font-semibold text-slate-600 dark:text-slate-200">
        Loading GreenQuest...
      </div>
    )
  }
  return currentUser ? <Navigate to="/dashboard" replace /> : children
}

function AppShell() {
  return (
    <div className="min-h-screen">
      <div className="pointer-events-none fixed inset-0 -z-10 opacity-70 dark:opacity-60">
        <div className="absolute -left-16 top-24 h-56 w-56 rounded-full bg-leaf/20 blur-3xl" />
        <div className="absolute right-0 top-12 h-44 w-44 rounded-full bg-sky/25 blur-3xl" />
        <div className="absolute bottom-0 left-1/3 h-56 w-56 rounded-full bg-earth/15 blur-3xl" />
      </div>
      <Navbar />
      <MotionMain
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="mx-auto w-full max-w-7xl px-4 pb-12 pt-6 sm:px-6 lg:px-8"
      >
        <Outlet />
      </MotionMain>
      <AiTutorWidget />
    </div>
  )
}

function EcoApp() {
  const { currentUser } = useEco()

  return (
    <Routes>
      <Route
        path="/"
        element={
          <PublicOnlyRoute>
            <div className="min-h-screen">
              <Navbar />
              <main className="mx-auto w-full max-w-7xl px-4 pb-12 pt-6 sm:px-6 lg:px-8">
                <LandingPage />
              </main>
            </div>
          </PublicOnlyRoute>
        }
      />
      <Route
        path="/login"
        element={
          <PublicOnlyRoute>
            <div className="min-h-screen">
              <Navbar />
              <main className="mx-auto w-full max-w-7xl px-4 pb-12 pt-6 sm:px-6 lg:px-8">
                <LoginPage />
              </main>
            </div>
          </PublicOnlyRoute>
        }
      />
      <Route
        path="/signup"
        element={
          <PublicOnlyRoute>
            <div className="min-h-screen">
              <Navbar />
              <main className="mx-auto w-full max-w-7xl px-4 pb-12 pt-6 sm:px-6 lg:px-8">
                <SignupPage />
              </main>
            </div>
          </PublicOnlyRoute>
        }
      />

      <Route
        element={
          <ProtectedRoute>
            <AppShell />
          </ProtectedRoute>
        }
      >
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/lessons" element={<LessonsPage />} />
        <Route path="/learn/:topicId/theory" element={<TheoryRoutePage />} />
        <Route path="/learn/:topicId/quiz" element={<QuizRoutePage />} />
        <Route path="/learn/:topicId/result" element={<ResultRoutePage />} />
        <Route path="/learn/:topicId/game" element={<GameRoutePage />} />
        <Route path="/game/:id" element={<StandaloneGamePage />} />
        <Route path="/leaderboard" element={<LeaderboardPage />} />
        <Route path="/profile" element={<ProfilePage />} />
      </Route>

      <Route path="*" element={<Navigate to={currentUser ? '/dashboard' : '/'} replace />} />
    </Routes>
  )
}

export default EcoApp
