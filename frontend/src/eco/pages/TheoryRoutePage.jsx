import { Navigate, useNavigate, useParams } from 'react-router-dom'
import { useEco } from '../context/EcoContext'
import TheoryPage from '../components/TheoryPage'

function TheoryRoutePage() {
  const { topicId } = useParams()
  const navigate = useNavigate()
  const { currentUser, isTopicUnlocked, topics } = useEco()
  const topic = topics.find((item) => item.id === topicId)

  if (!topic) {
    return <Navigate to="/dashboard" replace />
  }

  const isLocked = !isTopicUnlocked(topic.id)
  const isCompleted = currentUser.progress.completedTopics.includes(topic.id)

  return (
    <TheoryPage
      topic={topic}
      isLocked={isLocked}
      isCompleted={isCompleted}
      onBack={() => navigate('/dashboard')}
      onNext={() => navigate(`/learn/${topic.id}/quiz`)}
    />
  )
}

export default TheoryRoutePage
