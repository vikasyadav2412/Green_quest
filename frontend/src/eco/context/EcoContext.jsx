import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import {
  apiLogin,
  apiMe,
  apiRegister,
  loadStoredToken,
  setAuthToken,
} from '../../api/client'
import {
  badgeCatalog,
  dailyQuestions,
  LESSON_POINT_PER_CORRECT,
  missionCatalog,
  PASS_PERCENT,
  topics,
} from '../data/learningContent'
import {
  buildMissions,
  computeBadgeIds,
  getCompletionPercent,
  getLevelState,
  getNextTopicId,
} from '../utils/gamification'
import {
  clearSessionId,
  getDayDifference,
  getTodayKey,
  loadSessionId,
  loadTheme,
  loadUsers,
  saveSessionId,
  saveTheme,
  saveUsers,
} from '../utils/storage'

const EcoContext = createContext(null)

const buildDefaultProgress = () => {
  const levelState = getLevelState(0)
  return {
    xp: 0,
    level: levelState.level,
    xpInLevel: levelState.xpInLevel,
    xpToNext: levelState.xpToNext,
    totalPoints: 0,
    completedTopics: [],
    unlockedTopicIds: [topics[0].id],
    quizAttempts: {},
    gameResults: {},
    badges: [],
    badgeMeta: {},
    missions: {},
    streakCount: 0,
    lastLoginDate: null,
    lastActivityDate: null,
    dailyQuestions: {},
  }
}

const pickDailyQuestion = (dateKey) => {
  if (!dailyQuestions.length) return null
  const date = new Date(`${dateKey}T00:00:00`)
  const dayOfYear = Math.floor((date - new Date(date.getFullYear(), 0, 0)) / 86400000)
  return dailyQuestions[dayOfYear % dailyQuestions.length]
}

const normalizeProgress = (inputProgress = {}) => {
  const merged = { ...buildDefaultProgress(), ...(inputProgress || {}) }

  merged.completedTopics = Array.isArray(merged.completedTopics)
    ? Array.from(new Set(merged.completedTopics))
    : []

  merged.unlockedTopicIds = Array.isArray(merged.unlockedTopicIds)
    ? Array.from(new Set([topics[0].id, ...merged.unlockedTopicIds]))
    : [topics[0].id]

  merged.quizAttempts =
    merged.quizAttempts && typeof merged.quizAttempts === 'object' ? merged.quizAttempts : {}
  merged.gameResults =
    merged.gameResults && typeof merged.gameResults === 'object' ? merged.gameResults : {}
  merged.badges = Array.isArray(merged.badges) ? merged.badges : []
  merged.badgeMeta = merged.badgeMeta && typeof merged.badgeMeta === 'object' ? merged.badgeMeta : {}
  merged.missions = merged.missions && typeof merged.missions === 'object' ? merged.missions : {}
  merged.dailyQuestions =
    merged.dailyQuestions && typeof merged.dailyQuestions === 'object' ? merged.dailyQuestions : {}

  const levelState = getLevelState(merged.xp)
  merged.level = levelState.level
  merged.xpInLevel = levelState.xpInLevel
  merged.xpToNext = levelState.xpToNext
  merged.badges = computeBadgeIds(merged)
  merged.missions = buildMissions(merged, merged.missions)

  return merged
}

const normalizeUser = (inputUser) => {
  const email =
    typeof inputUser?.email === 'string' ? inputUser.email.trim().toLowerCase() : ''
  const id =
    inputUser?.id ||
    (typeof crypto !== 'undefined' && crypto.randomUUID
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(16).slice(2)}`)

  return {
    id: String(id),
    name:
      typeof inputUser?.name === 'string' && inputUser.name.trim().length
        ? inputUser.name.trim()
        : 'Eco Learner',
    email,
    role: inputUser?.role || 'student',
    password: typeof inputUser?.password === 'string' ? inputUser.password : '',
    joinedAt: inputUser?.joinedAt || new Date().toISOString(),
    progress: normalizeProgress(inputUser?.progress),
  }
}

const applyStreakConsistency = (progress) => {
  const today = getTodayKey()
  const consistentProgress = { ...progress }

  if (!consistentProgress.lastActivityDate) {
    return consistentProgress
  }

  const diff = getDayDifference(consistentProgress.lastActivityDate, today)
  if (diff <= 0) {
    return consistentProgress
  }

  const previousDayDaily = consistentProgress.dailyQuestions[consistentProgress.lastActivityDate]
  const missedDailyQuestion = !previousDayDaily || !previousDayDaily.isCorrect

  if (diff > 1 || missedDailyQuestion) {
    consistentProgress.streakCount = 0
  }

  return consistentProgress
}

const recordDailyActivity = (progress) => {
  const today = getTodayKey()
  if (progress.lastActivityDate === today) {
    return progress
  }

  let nextStreak = Number(progress.streakCount) || 0
  const diff = progress.lastActivityDate ? getDayDifference(progress.lastActivityDate, today) : 0
  if (!progress.lastActivityDate || diff === 1) {
    nextStreak += 1
  } else if (diff > 1) {
    nextStreak = 1
  }

  return {
    ...progress,
    streakCount: Math.max(1, nextStreak),
    lastActivityDate: today,
    lastLoginDate: today,
  }
}

const awardBadges = (progress, previousBadgeIds) => {
  const now = new Date().toISOString()
  const updatedBadgeIds = computeBadgeIds(progress)
  const badgeMeta = { ...(progress.badgeMeta || {}) }
  const newBadgeIds = []

  updatedBadgeIds.forEach((id) => {
    if (!previousBadgeIds.includes(id)) {
      newBadgeIds.push(id)
      badgeMeta[id] = now
    } else if (!badgeMeta[id]) {
      badgeMeta[id] = now
    }
  })

  return { updatedBadgeIds, newBadgeIds, badgeMeta }
}

export function EcoProvider({ children }) {
  const [users, setUsers] = useState(() => loadUsers().map(normalizeUser))
  const [sessionId, setSessionId] = useState(() => loadSessionId())
  const [theme, setTheme] = useState(() => loadTheme())
  const [lastQuizResult, setLastQuizResult] = useState(null)
  const [lastGameResult, setLastGameResult] = useState(null)
  const [authReady, setAuthReady] = useState(false)

  const mergeAuthenticatedUser = (backendUser) => {
    const userId = String(backendUser?.id || '')
    if (!userId) throw new Error('Invalid authenticated user.')

    const existingUser = users.find((user) => String(user.id) === userId)
    const backendPoints = Number(backendUser?.total_xp ?? backendUser?.totalXp ?? 0) || 0
    const baseProgress = normalizeProgress(existingUser?.progress)
    const mergedProgress = normalizeProgress({
      ...baseProgress,
      xp: Math.max(Number(baseProgress.xp) || 0, backendPoints),
      totalPoints: Math.max(Number(baseProgress.totalPoints) || 0, backendPoints),
      streakCount: Number(backendUser?.currentStreak ?? baseProgress.streakCount ?? 0) || 0,
    })

    const mergedUser = normalizeUser({
      ...existingUser,
      id: userId,
      name: backendUser.name || existingUser?.name,
      email: backendUser.email || existingUser?.email,
      role: backendUser.role || existingUser?.role,
      progress: mergedProgress,
    })

    setUsers((prev) => {
      const withoutUser = prev.filter((user) => String(user.id) !== userId)
      return [...withoutUser, mergedUser]
    })
    setSessionId(userId)
    return mergedUser
  }

  useEffect(() => {
    saveUsers(users)
  }, [users])

  useEffect(() => {
    if (sessionId) {
      saveSessionId(sessionId)
    } else {
      clearSessionId()
    }
  }, [sessionId])

  useEffect(() => {
    let cancelled = false

    const restoreSession = async () => {
      const token = loadStoredToken()
      if (!token) {
        if (!cancelled) setAuthReady(true)
        return
      }

      try {
        const data = await apiMe()
        if (!cancelled && data?.success && data.user) {
          mergeAuthenticatedUser(data.user)
        }
      } catch {
        setAuthToken(null)
        if (!cancelled) setSessionId(null)
      } finally {
        if (!cancelled) setAuthReady(true)
      }
    }

    restoreSession()
    return () => {
      cancelled = true
    }
    // Run once on boot; mergeAuthenticatedUser intentionally uses initial local cache.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    saveTheme(theme)
    document.documentElement.classList.toggle('dark', theme === 'dark')
  }, [theme])

  const currentUser = useMemo(
    () => users.find((user) => String(user.id) === String(sessionId)) || null,
    [users, sessionId],
  )

  const completionPercent = currentUser
    ? getCompletionPercent(currentUser.progress.completedTopics.length, topics.length)
    : 0

  const continueTopicId = useMemo(() => {
    if (!currentUser) return topics[0].id
    const completed = new Set(currentUser.progress.completedTopics)
    const unlocked = new Set(currentUser.progress.unlockedTopicIds)
    const nextUnlocked = topics.find((topic) => unlocked.has(topic.id) && !completed.has(topic.id))
    if (nextUnlocked) return nextUnlocked.id
    const nextUnfinished = topics.find((topic) => !completed.has(topic.id))
    return nextUnfinished?.id || topics[topics.length - 1].id
  }, [currentUser])

  const leaderboard = useMemo(() => {
    return users
      .map((user) => ({
        id: user.id,
        name: user.name,
        level: user.progress.level,
        xp: user.progress.xp,
        totalPoints: user.progress.totalPoints,
        streakCount: user.progress.streakCount || 0,
        completedTopics: user.progress.completedTopics.length,
      }))
      .sort((a, b) => {
        if (b.totalPoints !== a.totalPoints) return b.totalPoints - a.totalPoints
        if (b.completedTopics !== a.completedTopics) return b.completedTopics - a.completedTopics
        if (b.streakCount !== a.streakCount) return b.streakCount - a.streakCount
        return b.xp - a.xp
      })
      .map((entry, index) => ({ ...entry, rank: index + 1 }))
  }, [users])

  const signup = async ({ name, email, password, college_name, grade }) => {
    const cleanName = name?.trim()
    const cleanEmail = email?.trim().toLowerCase()
    const cleanPassword = password?.trim()
    if (!cleanName || !cleanEmail || !cleanPassword) {
      throw new Error('Please fill all fields to create your account.')
    }
    let data = null
    try {
      data = await apiRegister({
        name: cleanName,
        email: cleanEmail,
        password: cleanPassword,
        college_name: college_name?.trim() || 'GreenQuest Learners',
        grade: grade?.trim() || 'General',
      })
    } catch (error) {
      throw new Error(error?.response?.data?.message || 'Could not create account.')
    }
    if (!data?.success || !data.token || !data.user) {
      throw new Error(data?.message || 'Could not create account.')
    }

    setAuthToken(data.token)
    const newUser = mergeAuthenticatedUser(data.user)
    setLastQuizResult(null)
    setLastGameResult(null)
    return newUser
  }

  const login = async ({ email, password }) => {
    const cleanEmail = email?.trim().toLowerCase()
    const cleanPassword = password?.trim()
    if (!cleanEmail || !cleanPassword) throw new Error('Please enter email and password.')

    let data = null
    try {
      data = await apiLogin({ email: cleanEmail, password: cleanPassword })
    } catch (error) {
      throw new Error(error?.response?.data?.message || 'Invalid email or password.')
    }
    if (!data?.success || !data.token || !data.user) {
      throw new Error(data?.message || 'Invalid email or password.')
    }

    setAuthToken(data.token)
    const updatedUser = mergeAuthenticatedUser(data.user)
    setLastQuizResult(null)
    setLastGameResult(null)
    return updatedUser
  }

  const logout = () => {
    setAuthToken(null)
    setSessionId(null)
    setLastQuizResult(null)
    setLastGameResult(null)
  }

  const toggleTheme = () => {
    setTheme((currentTheme) => (currentTheme === 'light' ? 'dark' : 'light'))
  }

  const updateProfile = ({ name }) => {
    if (!currentUser) return null
    const cleanName = name?.trim()
    if (!cleanName) throw new Error('Name cannot be empty.')

    let updated = null
    setUsers((prev) =>
      prev.map((user) => {
        if (user.id !== currentUser.id) return user
        updated = { ...user, name: cleanName }
        return updated
      }),
    )
    return updated
  }

  const isTopicUnlocked = (topicId) => {
    if (!currentUser) return false
    return currentUser.progress.unlockedTopicIds.includes(topicId)
  }

  const isGameUnlocked = (topicId) => {
    if (!currentUser) return false
    return topics.some((topic) => topic.id === topicId)
  }

  const submitQuiz = (topicId, answers) => {
    if (!currentUser) throw new Error('You need to login before submitting a quiz.')
    const topic = topics.find((item) => item.id === topicId)
    if (!topic) throw new Error('Selected topic was not found.')
    if (!isTopicUnlocked(topicId)) {
      throw new Error('This lesson is still locked. Pass earlier lessons first.')
    }

    let computedResult = null

    setUsers((prev) =>
      prev.map((user) => {
        if (user.id !== currentUser.id) return user

        const previousProgress = recordDailyActivity(applyStreakConsistency(normalizeProgress(user.progress)))
        const previousBadges = [...previousProgress.badges]
        const questionResults = topic.questions.map((question, index) => {
          const selectedIndex = Number.isInteger(answers?.[index]) ? answers[index] : -1
          return {
            question: question.question,
            options: question.options,
            selectedIndex,
            correctIndex: question.answer,
            isCorrect: selectedIndex === question.answer,
            explanation: question.explanation,
          }
        })

        const correctCount = questionResults.filter((item) => item.isCorrect).length
        const totalQuestions = topic.questions.length
        const scorePercent = Math.round((correctCount / totalQuestions) * 100)
        const pointsEarned = correctCount * LESSON_POINT_PER_CORRECT
        const passed = scorePercent >= PASS_PERCENT

        const nextProgress = {
          ...previousProgress,
          xp: previousProgress.xp + pointsEarned,
          totalPoints: previousProgress.totalPoints + pointsEarned,
          quizAttempts: {
            ...previousProgress.quizAttempts,
            [topicId]: {
              scorePercent,
              correctCount,
              totalQuestions,
              pointsEarned,
              passed,
              attemptedAt: new Date().toISOString(),
            },
          },
          gameResults: {
            ...previousProgress.gameResults,
            [topicId]: {
              ...(previousProgress.gameResults?.[topicId] || {}),
              unlocked: passed,
            },
          },
        }

        if (passed) {
          const completed = new Set(nextProgress.completedTopics)
          completed.add(topicId)
          nextProgress.completedTopics = Array.from(completed)

          const unlocked = new Set(nextProgress.unlockedTopicIds)
          unlocked.add(topicId)
          const nextTopicId = getNextTopicId(topicId)
          if (nextTopicId) unlocked.add(nextTopicId)
          nextProgress.unlockedTopicIds = Array.from(unlocked)
        }

        const missionState = buildMissions(nextProgress, previousProgress.missions)
        let bonusXp = 0
        const unlockedMissionIds = []
        for (const mission of missionCatalog) {
          const currentMission = missionState[mission.id]
          if (currentMission.completed && !currentMission.awarded) {
            currentMission.awarded = true
            bonusXp += mission.rewardXp
            unlockedMissionIds.push(mission.id)
          }
        }
        nextProgress.xp += bonusXp
        nextProgress.totalPoints += bonusXp

        const levelState = getLevelState(nextProgress.xp)
        nextProgress.level = levelState.level
        nextProgress.xpInLevel = levelState.xpInLevel
        nextProgress.xpToNext = levelState.xpToNext
        nextProgress.missions = missionState

        const badgeUpdate = awardBadges(nextProgress, previousBadges)
        nextProgress.badges = badgeUpdate.updatedBadgeIds
        nextProgress.badgeMeta = badgeUpdate.badgeMeta

        computedResult = {
          topicId,
          topicName: topic.topic,
          questionResults,
          scorePercent,
          correctCount,
          totalQuestions,
          pointsEarned,
          passed,
          newBadgeIds: badgeUpdate.newBadgeIds,
          unlockedMissionIds,
          leveledUp: levelState.level > previousProgress.level,
          currentLevel: levelState.level,
          bonusXp,
          nextTopicId: getNextTopicId(topicId),
          gameUnlocked: passed,
        }

        return { ...user, progress: nextProgress }
      }),
    )

    setLastQuizResult(computedResult)
    return computedResult
  }

  const completeGame = (topicId, score) => {
    if (!currentUser) throw new Error('Please login first.')
    const topic = topics.find((item) => item.id === topicId)
    if (!topic) throw new Error('Topic not found.')

    let computedGameResult = null
    setUsers((prev) =>
      prev.map((user) => {
        if (user.id !== currentUser.id) return user
        const previousProgress = recordDailyActivity(applyStreakConsistency(normalizeProgress(user.progress)))
        const previousBadges = [...previousProgress.badges]
        const safeScore = Math.max(0, Math.round(Number(score) || 0))
        const xpReward = Math.max(10, Math.round(safeScore * 0.6))
        const previousBest = previousProgress.gameResults?.[topicId]?.bestScore || 0

        const nextProgress = {
          ...previousProgress,
          xp: previousProgress.xp + xpReward,
          totalPoints: previousProgress.totalPoints + xpReward,
          gameResults: {
            ...previousProgress.gameResults,
            [topicId]: {
              unlocked: true,
              playedAt: new Date().toISOString(),
              lastScore: safeScore,
              bestScore: Math.max(previousBest, safeScore),
            },
          },
        }

        const levelState = getLevelState(nextProgress.xp)
        nextProgress.level = levelState.level
        nextProgress.xpInLevel = levelState.xpInLevel
        nextProgress.xpToNext = levelState.xpToNext

        const badgeUpdate = awardBadges(nextProgress, previousBadges)
        nextProgress.badges = badgeUpdate.updatedBadgeIds
        nextProgress.badgeMeta = badgeUpdate.badgeMeta
        nextProgress.missions = buildMissions(nextProgress, previousProgress.missions)

        computedGameResult = {
          topicId,
          topicName: topic.topic,
          score: safeScore,
          xpReward,
          leveledUp: levelState.level > previousProgress.level,
          level: levelState.level,
          newBadgeIds: badgeUpdate.newBadgeIds,
        }

        return { ...user, progress: nextProgress }
      }),
    )

    setLastGameResult(computedGameResult)
    return computedGameResult
  }

  const getTodayQuestion = () => {
    return pickDailyQuestion(getTodayKey())
  }

  const submitDailyQuestion = (selectedIndex) => {
    if (!currentUser) throw new Error('Please login first.')
    const today = getTodayKey()
    const question = pickDailyQuestion(today)
    if (!question) throw new Error('No daily question available.')

    let result = null
    setUsers((prev) =>
      prev.map((user) => {
        if (user.id !== currentUser.id) return user
        const previousProgress = applyStreakConsistency(normalizeProgress(user.progress))
        if (previousProgress.dailyQuestions[today]) {
          const existing = previousProgress.dailyQuestions[today]
          result = {
            alreadyAnswered: true,
            questionId: existing.questionId,
            isCorrect: existing.isCorrect,
            xpReward: existing.xpReward || 0,
          }
          return user
        }

        const isCorrect = Number(selectedIndex) === Number(question.answer)
        const xpReward = isCorrect ? 20 : 0
        const withActivity = recordDailyActivity(previousProgress)
        const nextProgress = {
          ...withActivity,
          xp: withActivity.xp + xpReward,
          totalPoints: withActivity.totalPoints + xpReward,
          dailyQuestions: {
            ...withActivity.dailyQuestions,
            [today]: {
              questionId: question.id,
              selectedIndex: Number(selectedIndex),
              isCorrect,
              xpReward,
              answeredAt: new Date().toISOString(),
            },
          },
        }

        const levelState = getLevelState(nextProgress.xp)
        nextProgress.level = levelState.level
        nextProgress.xpInLevel = levelState.xpInLevel
        nextProgress.xpToNext = levelState.xpToNext
        nextProgress.badges = computeBadgeIds(nextProgress)
        nextProgress.missions = buildMissions(nextProgress, withActivity.missions)

        result = {
          alreadyAnswered: false,
          questionId: question.id,
          isCorrect,
          xpReward,
        }
        return { ...user, progress: nextProgress }
      }),
    )

    return result
  }

  const contextValue = {
    users,
    currentUser,
    authReady,
    topics,
    badgeCatalog,
    missionCatalog,
    leaderboard,
    completionPercent,
    continueTopicId,
    theme,
    lastQuizResult,
    lastGameResult,
    PASS_PERCENT,
    login,
    signup,
    logout,
    updateProfile,
    toggleTheme,
    isTopicUnlocked,
    isGameUnlocked,
    submitQuiz,
    completeGame,
    getTodayQuestion,
    submitDailyQuestion,
    getNextTopicId,
  }

  return <EcoContext.Provider value={contextValue}>{children}</EcoContext.Provider>
}

export const useEco = () => {
  const context = useContext(EcoContext)
  if (!context) throw new Error('useEco must be used inside EcoProvider')
  return context
}
