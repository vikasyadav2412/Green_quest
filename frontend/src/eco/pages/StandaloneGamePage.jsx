import { Navigate, useNavigate, useParams } from 'react-router-dom'
import { useEco } from '../context/EcoContext'
import MiniGameArena from '../components/MiniGameArena'

function StandaloneGamePage() {
  const { id: gameId } = useParams()
  const navigate = useNavigate()
  const { completeGame, topics } = useEco()

  const topic = topics.find((item) => item.game === gameId)
  if (!topic) return <Navigate to="/dashboard" replace />

  return (
    <MiniGameArena
      topic={topic}
      onComplete={(score) => {
        completeGame(topic.id, score)
        navigate('/dashboard')
      }}
    />
  )
}

export default StandaloneGamePage
