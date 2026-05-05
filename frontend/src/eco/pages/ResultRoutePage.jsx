import { Navigate, useLocation, useNavigate, useParams } from 'react-router-dom'
import { useEco } from '../context/EcoContext'
import ResultPage from '../components/ResultPage'
import { launchGame } from '../../utils/gameLauncher'

function ResultRoutePage() {
  const { topicId } = useParams()
  const location = useLocation()
  const navigate = useNavigate()
  const { badgeCatalog, getNextTopicId, lastQuizResult, missionCatalog, topics } = useEco()

  const topic = topics.find((item) => item.id === topicId)
  if (!topic) {
    return <Navigate to="/dashboard" replace />
  }

  const routeResult = location.state?.result
  const fallbackResult =
    lastQuizResult && lastQuizResult.topicId === topic.id ? lastQuizResult : null
  const result = routeResult || fallbackResult

  if (!result) {
    return <Navigate to={`/learn/${topic.id}/quiz`} replace />
  }

  const nextTopicId = result.nextTopicId || getNextTopicId(topic.id)

  return (
    <ResultPage
      result={result}
      topic={topic}
      badgeCatalog={badgeCatalog}
      missionCatalog={missionCatalog}
      onRetry={() => navigate(`/learn/${topic.id}/quiz`)}
      onPlayGame={() => launchGame(topic.game)}
      onBackDashboard={() => navigate('/dashboard')}
      onNext={() => {
        if (nextTopicId) {
          navigate(`/learn/${nextTopicId}/theory`)
        } else {
          navigate('/dashboard')
        }
      }}
    />
  )
}

export default ResultRoutePage
