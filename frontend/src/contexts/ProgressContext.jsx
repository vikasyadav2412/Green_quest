import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useAuth } from './AuthContext';
import { apiProgress, apiProgressUpdate, apiLearningProgress, apiLessonComplete } from '../api/client';
import { getSocket } from '../api/socket';

const emptyProgress = {
  totalXP: 0,
  badges: [],
  unitsCompleted: 0,
  gamesPlayed: 0,
  currentStreak: 0,
  longestStreak: 0,
  lastActiveDate: null,
  chapterProgress: {},
  gameProgress: {},
  lessonProgress: {},
  quizScores: {},
};

const emptyLearning = { byCourse: [], overall: { completedLessons: 0, totalLessons: 0 } };

const ProgressContext = createContext();

export const useProgress = () => {
  const context = useContext(ProgressContext);
  if (!context) {
    throw new Error('useProgress must be used within ProgressProvider');
  }
  return context;
};

export const ProgressProvider = ({ children }) => {
  const { user, token } = useAuth();
  const [progress, setProgress] = useState(emptyProgress);
  const [learning, setLearning] = useState(emptyLearning);
  const [loading, setLoading] = useState(false);

  const mergeServer = useCallback((p) => {
    if (!p) return;
    setProgress({
      totalXP: p.totalXP ?? 0,
      badges: p.badges ?? [],
      unitsCompleted: p.unitsCompleted ?? 0,
      gamesPlayed: p.gamesPlayed ?? 0,
      currentStreak: p.currentStreak ?? 0,
      longestStreak: p.longestStreak ?? 0,
      lastActiveDate: p.lastActiveDate,
      chapterProgress: p.chapterProgress ?? {},
      gameProgress: p.gameProgress ?? {},
      lessonProgress: p.lessonProgress ?? {},
      quizScores: p.quizScores ?? {},
    });
  }, []);

  const refresh = useCallback(async () => {
    if (!user || user.role !== 'student') {
      setProgress(emptyProgress);
      setLearning(emptyLearning);
      return;
    }
    setLoading(true);
    try {
      const [data, learn] = await Promise.all([apiProgress(), apiLearningProgress()]);
      if (data?.success && data.progress) mergeServer(data.progress);
      if (learn?.success) {
        setLearning({
          byCourse: learn.byCourse || [],
          overall: learn.overall || emptyLearning.overall,
        });
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, [user, mergeServer]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  useEffect(() => {
    if (!token || !user || user.role !== 'student') return undefined;
    const socket = getSocket(token);
    const onLb = () => refresh();
    const onProg = () => refresh();
    const onLearn = () => refresh();

    socket.on('leaderboard:refresh', onLb);
    socket.on('progress:updated', onProg);
    socket.on('learning:progress', onLearn);
    return () => {
      socket.off('leaderboard:refresh', onLb);
      socket.off('progress:updated', onProg);
      socket.off('learning:progress', onLearn);
    };
  }, [token, user, refresh]);

  const addXP = async (amount) => {
    try {
      await apiProgressUpdate({ type: 'xp_bonus', payload: { amount } });
      await refresh();
    } catch (e) {
      console.error(e);
    }
  };

  const completeLesson = async (chapterIdOrLessonId, lessonIdMaybe) => {
    try {
      const lessonId = Number(lessonIdMaybe ?? chapterIdOrLessonId);
      if (!lessonId) return;

      await apiLessonComplete(lessonId);
      await refresh();
    } catch (e) {
      console.error(e);
    }
  };

  const completeChapter = async (chapterId, xpReward) => {
    try {
      await apiProgressUpdate({
        type: 'chapter_complete',
        payload: { chapterId: Number(chapterId), xpReward: xpReward ?? 100 },
      });
      await refresh();
    } catch (e) {
      console.error(e);
    }
  };

  const playGame = async (gameSlug, score, level, options = {}) => {
    try {
      await apiProgressUpdate({
        type: 'game_play',
        payload: {
          gameSlug,
          score,
          level,
          completed: options.completed ?? false,
          xpReward: options.xpReward,
        },
      });
      await refresh();
    } catch (e) {
      console.error(e);
    }
  };

  const updateStreak = async () => {
    try {
      await apiProgressUpdate({ type: 'streak', payload: {} });
      await refresh();
    } catch (e) {
      console.error(e);
    }
  };

  const saveQuizScore = async (quizId, score, totalQuestions) => {
    try {
      const xp = score === totalQuestions ? 20 : 10;
      await apiProgressUpdate({
        type: 'quiz_submit',
        payload: { quizId, score, totalQuestions, xp },
      });
      await refresh();
    } catch (e) {
      console.error(e);
    }
  };

  const getChapterProgress = (chapterId) => {
    const chapter = progress.chapterProgress[chapterId];
    return chapter ? 100 : 0;
  };

  const getGameProgress = (gameId) => {
    const game = progress.gameProgress[gameId];
    if (!game) return 0;
    return Math.min(((game.currentLevel || 1) / 10) * 100, 100);
  };

  return (
    <ProgressContext.Provider
      value={{
        progress,
        learning,
        loading,
        refreshProgress: refresh,
        addXP,
        completeLesson,
        completeChapter,
        playGame,
        updateStreak,
        saveQuizScore,
        getChapterProgress,
        getGameProgress,
      }}
    >
      {children}
    </ProgressContext.Provider>
  );
};
