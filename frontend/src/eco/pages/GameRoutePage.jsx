import { Navigate, useNavigate, useParams } from 'react-router-dom'
import { useEco } from '../context/EcoContext'
import MiniGameArena from '../components/MiniGameArena'

function GameRoutePage() {
  const { topicId } = useParams()
  const navigate = useNavigate()
  const { completeGame, isGameUnlocked, topics } = useEco()

  const topic = topics.find((item) => item.id === topicId)
  if (!topic) return <Navigate to="/dashboard" replace />
  if (!isGameUnlocked(topic.id)) return <Navigate to={`/learn/${topic.id}/quiz`} replace />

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

export default GameRoutePage
