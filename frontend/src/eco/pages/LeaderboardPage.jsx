import Leaderboard from '../components/Leaderboard'
import { useEco } from '../context/EcoContext'
import { useEffect, useState } from 'react'
import { apiLeaderboard } from '../../api/client'
import { getLevelState } from '../utils/gamification'

function mapApiRow(item) {
  const pts = Number(item.total_score ?? item.score ?? item.points ?? item.totalPoints ?? 0)
  const streak = Number(item.streak ?? item.streak_count ?? item.streakCount ?? 0)
  const completed = Number(item.completed_lessons ?? item.completedTopics ?? 0)
  const xp = Number(item.total_xp ?? pts)
  const level = getLevelState(xp).level
  const uid = item.user_id ?? item.id
  return {
    id: uid != null ? String(uid) : String(item.rank),
    rank: Number(item.rank) || 0,
    name: item.username || item.name || 'Student',
    level,
    xp,
    totalPoints: pts,
    streakCount: streak,
    completedTopics: completed,
  }
}

function LeaderboardPage() {
  const { currentUser, leaderboard } = useEco()
  const [entries, setEntries] = useState(() =>
    (leaderboard || []).map((e) => ({
      ...e,
      id: e.id != null ? String(e.id) : undefined,
      totalPoints: Number(e.totalPoints ?? 0),
      streakCount: Number(e.streakCount ?? 0),
      completedTopics: Number(e.completedTopics ?? 0),
      level: Number(e.level ?? 1),
    })),
  )

  useEffect(() => {
    let mounted = true
    const loadLeaderboard = async () => {
      try {
        const token = localStorage.getItem('token')
        if (!token) {
          setEntries(
            (leaderboard || []).map((e) => ({
              ...e,
              id: e.id != null ? String(e.id) : undefined,
              totalPoints: Number(e.totalPoints ?? 0),
              streakCount: Number(e.streakCount ?? 0),
              completedTopics: Number(e.completedTopics ?? 0),
              level: Number(e.level ?? 1),
            })),
          )
          return
        }
        const data = await apiLeaderboard(100)
        if (!mounted || !data?.success) return
        const mapped = (data.leaderboard || []).map(mapApiRow)
        setEntries(mapped.length ? mapped : [])
      } catch {
        setEntries(
          (leaderboard || []).map((e) => ({
            ...e,
            id: e.id != null ? String(e.id) : undefined,
            totalPoints: Number(e.totalPoints ?? 0),
            streakCount: Number(e.streakCount ?? 0),
            completedTopics: Number(e.completedTopics ?? 0),
            level: Number(e.level ?? 1),
          })),
        )
      }
    }

    loadLeaderboard()
    const refreshTimer = window.setInterval(loadLeaderboard, 15000)
    return () => {
      mounted = false
      window.clearInterval(refreshTimer)
    }
  }, [leaderboard])

  return (
    <Leaderboard entries={entries} currentUserId={currentUser?.id != null ? String(currentUser.id) : ''} />
  )
}

export default LeaderboardPage
