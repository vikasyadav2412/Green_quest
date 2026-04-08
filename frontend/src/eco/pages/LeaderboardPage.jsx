import Leaderboard from '../components/Leaderboard'
import { useEco } from '../context/EcoContext'

function LeaderboardPage() {
  const { currentUser, leaderboard } = useEco()

  return <Leaderboard entries={leaderboard} currentUserId={currentUser.id} />
}

export default LeaderboardPage
