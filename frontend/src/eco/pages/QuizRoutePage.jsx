import { Navigate, useNavigate, useParams } from 'react-router-dom'
import { useEco } from '../context/EcoContext'
import QuizPage from '../components/QuizPage'

function QuizRoutePage() {
  const { topicId } = useParams()
  const navigate = useNavigate()
  const { isTopicUnlocked, submitQuiz, topics } = useEco()
  const topic = topics.find((item) => item.id === topicId)

  if (!topic) {
    return <Navigate to="/dashboard" replace />
  }

  if (!isTopicUnlocked(topic.id)) {
    return <Navigate to={`/learn/${topic.id}/theory`} replace />
  }

  const handleComplete = (answers) => {
    const result = submitQuiz(topic.id, answers)
    navigate(`/learn/${topic.id}/result`, { state: { result } })
  }

  return (
    <QuizPage
      topic={topic}
      onBack={() => navigate(`/learn/${topic.id}/theory`)}
      onComplete={handleComplete}
    />
  )
}

export default QuizRoutePage
