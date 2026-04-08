import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { FaArrowLeft, FaCheckCircle, FaBolt, FaLock, FaPlay } from 'react-icons/fa';
import { apiCourse, apiLessonsByCourse } from '../../api/client';
import { useAuth } from '../../contexts/AuthContext';
import { useProgress } from '../../contexts/ProgressContext';
import { getSocket } from '../../api/socket';
import './CourseLessons.css';

const CourseLessons = () => {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const { user, token } = useAuth();
  const { completeLesson } = useProgress();

  const courseIdNum = Number(courseId);
  const [courseMeta, setCourseMeta] = useState({ title: '' });
  const [lessons, setLessons] = useState([]);
  const [error, setError] = useState('');

  const progress = useMemo(() => {
    const total = lessons.length;
    const completed = lessons.filter((l) => l.completed).length;
    return { total, completed, percent: total ? Math.round((completed / total) * 100) : 0 };
  }, [lessons]);

  const reload = async () => {
    try {
      setError('');
      const [courseRes, lessonsRes] = await Promise.all([
        apiCourse(courseIdNum),
        apiLessonsByCourse(courseIdNum),
      ]);
      if (!courseRes?.success) throw new Error('Failed to load course.');
      if (!lessonsRes?.success) throw new Error('Failed to load lessons.');

      setCourseMeta({ title: courseRes.course?.title || '' });
      setLessons(lessonsRes.lessons || []);
    } catch {
      setError('Could not load lessons.');
    }
  };

  useEffect(() => {
    reload();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [courseIdNum]);

  useEffect(() => {
    if (!token || !user || user.role !== 'student') return undefined;
    const socket = getSocket(token);
    const onLearn = () => reload();
    socket.on('learning:progress', onLearn);
    return () => socket.off('learning:progress', onLearn);
  }, [token, user, courseIdNum]);

  const handleBack = () => navigate('/student/courses');

  const handleMarkComplete = async (lesson) => {
    if (!lesson.unlocked && !lesson.completed) return;

    // ✅ Optimistic UI
    setLessons((prev) =>
      prev.map((l) =>
        l.id === lesson.id
          ? {
              ...l,
              completed: true,
              unlocked: true,
              gameUnlocked: !!l.hasGame,
              completedAt: new Date().toISOString(),
            }
          : l
      )
    );

    try {
      await completeLesson(lesson.id);
      await reload();
    } catch {
      await reload();
    }
  };

  return (
    <div className="course-lessons">
      <button onClick={handleBack} className="back-btn">
        <FaArrowLeft /> Back to Courses
      </button>

      <div className="page-header">
        <h1>{courseMeta.title || `Course ${courseIdNum}`}</h1>
        <div className="course-progress">
          <div className="progress-top">
            <span className="progress-label">Course Progress</span>
            <span className="progress-value">
              {progress.completed}/{progress.total} lessons • {progress.percent}%
            </span>
          </div>
          <div className="progress-bar-container">
            <div className="progress-bar" style={{ width: `${progress.percent}%` }} />
          </div>
        </div>
      </div>

      {error && <div className="error-message">{error}</div>}

      <div className="lessons-list">
        {lessons.map((lesson) => {
          const locked = !lesson.unlocked && !lesson.completed;
          return (
            <div
              key={lesson.id}
              className={`lesson-card ${lesson.completed ? 'completed' : ''} ${
                locked ? 'locked' : ''
              }`}
            >
              <div className="lesson-card-header">
                <div className="lesson-title-block">
                  {lesson.completed ? (
                    <FaCheckCircle className="lesson-status-icon completed" />
                  ) : locked ? (
                    <FaLock className="lesson-status-icon locked" />
                  ) : (
                    <FaBolt className="lesson-status-icon available" />
                  )}

                  <div className="lesson-title-meta">
                    <h2 className="lesson-title">{lesson.title}</h2>
                    <div className="lesson-subtitle">
                      <span className="difficulty-badge">{lesson.difficulty}</span>
                      {lesson.completedAt && <span className="completed-timestamp">Completed</span>}
                    </div>
                  </div>
                </div>
              </div>

              {lesson.description && <p className="lesson-description">{lesson.description}</p>}

              <div className="lesson-actions">
                <button
                  className="secondary-btn"
                  onClick={() => navigate(`/student/lesson/${lesson.id}`)}
                  disabled={locked}
                >
                  {locked ? 'Locked' : 'View Lesson'}
                </button>

                <button
                  className="primary-btn"
                  disabled={lesson.completed || locked}
                  onClick={() => handleMarkComplete(lesson)}
                >
                  {lesson.completed ? 'Completed' : 'Mark Complete'}
                </button>

                <button
                  className="game-btn"
                  disabled={!lesson.gameUnlocked}
                  onClick={() => navigate(`/student/lesson-game/${lesson.id}`)}
                >
                  <FaPlay /> Play Game
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default CourseLessons;

