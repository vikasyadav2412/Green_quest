import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaBookOpen } from 'react-icons/fa';
import { apiCoursesList } from '../../api/client';
import { useProgress } from '../../contexts/ProgressContext';
import './MyCourses.css';

const MyCourses = () => {
  const navigate = useNavigate();
  const { learning } = useProgress();
  const [courses, setCourses] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const data = await apiCoursesList();
        if (!cancelled && data.success) {
          setCourses(data.courses || []);
        }
      } catch {
        if (!cancelled) setError('Could not load courses.');
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  const overallPercent = useMemo(() => {
    const totalLessons = learning?.overall?.totalLessons ?? 0;
    if (!totalLessons) return 0;
    return Math.round(((learning?.overall?.completedLessons ?? 0) / totalLessons) * 100);
  }, [learning]);

  return (
    <div className="my-courses">
      <h1>My Courses</h1>
      {error && <div className="error-message">{error}</div>}

      <div className="overall-card">
        <div className="unit-header">
          <h2>
            <FaBookOpen /> Overall Progress
          </h2>
          <span className="progress-badge">{overallPercent}% Complete</span>
        </div>

        <div className="progress-bar-container">
          <div className="progress-bar" style={{ width: `${overallPercent}%` }} />
        </div>

        <div className="overall-subtitle">
          Lessons: {learning?.overall?.completedLessons ?? 0}/
          {learning?.overall?.totalLessons ?? 0}
        </div>
      </div>

      <div className="units-grid">
        {courses.map((course) => {
          const row = (learning?.byCourse || []).find((c) => c.courseId === course.id);
          const completedLessons = row?.completedLessons ?? 0;
          const totalLessons = row?.totalLessons ?? course.lesson_count ?? 0;
          const progressPercent = row?.percent ?? 0;

          return (
            <div key={course.id} className="unit-card">
              <div className="unit-header">
                <h2>{course.title}</h2>
                <span className="progress-badge">{progressPercent}% Complete</span>
              </div>

              {course.description && <p className="unit-description">{course.description}</p>}

              <div className="progress-bar-container">
                <div className="progress-bar" style={{ width: `${progressPercent}%` }} />
              </div>

              <div className="lessons-meta">
                Lessons: {completedLessons}/{totalLessons} completed
              </div>

              <button
                className="lesson-btn"
                onClick={() => navigate(`/student/courses/${course.id}`)}
              >
                View Lessons
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default MyCourses;
