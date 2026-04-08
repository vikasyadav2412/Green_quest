import { missionCatalog, topics } from '../data/learningContent'

export const XP_PER_LEVEL = 100

export const getLevelState = (xpValue) => {
  const xp = Number.isFinite(xpValue) ? Math.max(0, xpValue) : 0
  const level = Math.floor(xp / XP_PER_LEVEL) + 1
  const xpInLevel = xp % XP_PER_LEVEL
  const xpToNext = XP_PER_LEVEL - xpInLevel

  return {
    level,
    xpInLevel,
    xpToNext: xpToNext === 0 ? XP_PER_LEVEL : xpToNext,
  }
}

export const getCompletionPercent = (completedTopicCount, totalTopics = topics.length) => {
  if (!totalTopics) {
    return 0
  }

  return Math.round((Math.max(0, completedTopicCount) / totalTopics) * 100)
}

export const getNextTopicId = (topicId) => {
  const currentIndex = topics.findIndex((topic) => topic.id === topicId)
  if (currentIndex === -1 || currentIndex >= topics.length - 1) {
    return null
  }

  return topics[currentIndex + 1].id
}

const getQuizAttemptValues = (quizAttempts = {}) =>
  Object.values(quizAttempts).filter((attempt) => attempt && typeof attempt === 'object')

const getBestQuizScore = (quizAttempts = {}) => {
  const attempts = getQuizAttemptValues(quizAttempts)
  if (!attempts.length) {
    return 0
  }

  return attempts.reduce(
    (maxScore, attempt) => Math.max(maxScore, Number(attempt.scorePercent) || 0),
    0,
  )
}

export const computeBadgeIds = (progress) => {
  const streak = Number(progress.streakCount) || 0
  const bestScore = getBestQuizScore(progress.quizAttempts)
  const badges = []

  if (streak >= 7) {
    badges.push('eco-starter')
  }

  if (streak >= 30) {
    badges.push('eco-champion')
  }

  if (bestScore === 100) {
    badges.push('quiz-master')
  }

  return badges
}

export const buildMissions = (progress, previousMissions = {}) => {
  const completedLessons = progress.completedTopics?.length || 0
  const bestScore = getBestQuizScore(progress.quizAttempts)

  return missionCatalog.reduce((accumulator, mission) => {
    const previous = previousMissions[mission.id] || {}
    let current = 0

    if (mission.id === 'complete-3-lessons') {
      current = completedLessons
    } else if (mission.id === 'score-80-quiz') {
      current = bestScore
    }

    const completed = current >= mission.target

    accumulator[mission.id] = {
      ...mission,
      current,
      completed,
      awarded: Boolean(previous.awarded),
    }

    return accumulator
  }, {})
}

export const missionProgressPercent = (missionState) => {
  if (!missionState || !missionState.target) {
    return 0
  }

  return Math.min(100, Math.round((missionState.current / missionState.target) * 100))
}
