import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { FaArrowLeft, FaCheckCircle, FaLock, FaPlay } from 'react-icons/fa';
import { apiLesson } from '../../api/client';
import { useProgress } from '../../contexts/ProgressContext';
import './LessonViewer.css';

const renderMarkdown = (text) => {
  const lines = String(text || '').split('\n');
  return lines.map((line, idx) => {
    const trimmed = line.trim();

    if (trimmed.startsWith('# ')) return <h2 key={idx}>{trimmed.substring(2)}</h2>;
    if (trimmed.startsWith('## ')) return <h3 key={idx}>{trimmed.substring(3)}</h3>;
    if (trimmed.startsWith('### ')) return <h4 key={idx}>{trimmed.substring(4)}</h4>;
    if (trimmed.startsWith('- **')) {
      const parts = trimmed.substring(4).split('**: ');
      return (
        <div key={idx} className="md-bullet">
          <strong>{parts[0]}</strong>: {parts[1]}
        </div>
      );
    }
    if (trimmed.startsWith('- ')) {
      return (
        <div key={idx} className="md-bullet">
          {trimmed.substring(2)}
        </div>
      );
    }
    if (!trimmed) return <br key={idx} />;
    return <p key={idx}>{trimmed}</p>;
  });
};

const LessonViewer = () => {
  const { lessonId } = useParams();
  const navigate = useNavigate();
  const { completeLesson } = useProgress();

  const lessonIdNum = Number(lessonId);
  const [lesson, setLesson] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [videoError, setVideoError] = useState('');

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      setLoading(true);
      setLoadError('');
      try {
        const data = await apiLesson(lessonIdNum);
        if (cancelled) return;
        if (!data?.success || !data.lesson) throw new Error('Lesson not found');
        setLesson(data.lesson);
      } catch {
        if (!cancelled) setLoadError('Could not load lesson.');
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    load();
    return () => {
      cancelled = true;
    };
  }, [lessonIdNum]);

  const locked = useMemo(() => {
    if (!lesson) return false;
    return !lesson.unlocked && !lesson.completed;
  }, [lesson]);

  const handleBack = () => {
    if (lesson?.course_id) navigate(`/student/courses/${lesson.course_id}`);
    else navigate('/student/courses');
  };

  const handleComplete = async () => {
    if (!lesson || lesson.completed || locked) return;

    // Optimistic
    setLesson((prev) =>
      prev
        ? {
            ...prev,
            completed: true,
            unlocked: true,
            completedAt: new Date().toISOString(),
          }
        : prev
    );

    try {
      await completeLesson(lesson.id);
      const data = await apiLesson(lesson.id);
      if (data?.success && data.lesson) setLesson(data.lesson);
    } catch {
      const data = await apiLesson(lesson.id);
      if (data?.success && data.lesson) setLesson(data.lesson);
    }
  };

  const normalizedVideoUrl = lesson?.videoUrl || lesson?.video_url || '';
  const isYoutube =
    normalizedVideoUrl.includes('youtube.com') ||
    normalizedVideoUrl.includes('youtu.be');
  const youtubeEmbedUrl = isYoutube
    ? `https://www.youtube.com/embed/${
        (normalizedVideoUrl.match(
          /(?:youtube\.com\/watch\?v=|youtu\.be\/)([a-zA-Z0-9_-]{6,})/
        ) || [])[1] || ''
      }`
    : '';

  if (loading) {
    return (
      <div className="lesson-viewer">
        <div className="error-message">Loading...</div>
      </div>
    );
  }

  if (loadError || !lesson) {
    return (
      <div className="lesson-viewer">
        <div className="error-message">{loadError || 'Lesson not found'}</div>
      </div>
    );
  }

  return (
    <div className="lesson-viewer">
      <button onClick={handleBack} className="back-btn">
        <FaArrowLeft /> Back to Lessons
      </button>

      <div className="lesson-header">
        <div className="lesson-header-top">
          <div className="lesson-title-block">
            <h1 className="lesson-title">{lesson.title}</h1>
            <div className="lesson-subtitle">
              <span className="difficulty-badge">
                {lesson.completed ? (
                  <span className="badge-ok">
                    <FaCheckCircle /> Completed
                  </span>
                ) : locked ? (
                  <span className="badge-locked">
                    <FaLock /> Locked
                  </span>
                ) : (
                  <span className="badge-available">{lesson.difficulty}</span>
                )}
              </span>
            </div>
          </div>
        </div>

        {lesson.description && <p className="lesson-description">{lesson.description}</p>}
      </div>

      <div className="lesson-content">
        {lesson.content_type === 'text' && lesson.body_content && (
          <div className="markdown-content">{renderMarkdown(lesson.body_content)}</div>
        )}

        {lesson.content_type === 'image' && lesson.image_url && (
          <div className="image-content">
            <img className="lesson-image" src={lesson.image_url} alt={lesson.title} />
          </div>
        )}

        {normalizedVideoUrl && (
          <div className="video-content">
            {isYoutube && youtubeEmbedUrl ? (
              <iframe
                title={lesson.title}
                src={youtubeEmbedUrl}
                loading="lazy"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                style={{ width: '100%', minHeight: '420px', border: 0, borderRadius: '12px' }}
                onError={() => setVideoError('Could not load video player.')}
              />
            ) : (
              <video
                controls
                preload="metadata"
                style={{ width: '100%', maxHeight: '520px', borderRadius: '12px', background: '#000' }}
                onError={() => setVideoError('Could not load this video.')}
              >
                <source src={normalizedVideoUrl} />
                Your browser does not support HTML5 video.
              </video>
            )}
            {videoError && (
              <div className="error-message" style={{ marginTop: '0.75rem' }}>
                {videoError}
              </div>
            )}
            <a className="video-link" href={normalizedVideoUrl} target="_blank" rel="noreferrer">
              Open video in new tab
            </a>
          </div>
        )}

        <div className="lesson-footer">
          <button className="complete-btn" onClick={handleComplete} disabled={lesson.completed || locked}>
            {lesson.completed ? 'Completed' : 'Mark Complete'}
          </button>

          <button
            className="game-btn"
            disabled={!lesson.completed || !lesson.hasGame}
            onClick={() => navigate(`/student/lesson-game/${lesson.id}`)}
          >
            {lesson.completed && lesson.hasGame ? 'Play Game' : 'Complete to unlock'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default LessonViewer;

