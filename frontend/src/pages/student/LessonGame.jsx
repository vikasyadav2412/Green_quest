import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { FaArrowLeft, FaCheckCircle, FaPlay, FaRedo, FaRobot } from 'react-icons/fa';
import { apiLesson, apiLessonGame, apiLessonGameSubmit } from '../../api/client';
import './LessonGame.css';

const LessonGame = () => {
  const { lessonId } = useParams();
  const navigate = useNavigate();

  const lessonIdNum = Number(lessonId);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [game, setGame] = useState(null);
  const [lessonDifficulty, setLessonDifficulty] = useState('');

  const [submitted, setSubmitted] = useState(false);
  const [result, setResult] = useState(null);

  // Quiz state
  const [quizAnswers, setQuizAnswers] = useState({});

  // Drag & drop state
  const [activeSlotId, setActiveSlotId] = useState(null);
  const [dragAnswers, setDragAnswers] = useState({});

  // Match state
  const [activeLeftId, setActiveLeftId] = useState(null);
  const [matchAnswers, setMatchAnswers] = useState({});

  const gameType = game?.type;
  const payload = game?.payload || {};

  const reload = async () => {
    setLoading(true);
    setError('');
    try {
      const [gameRes, lessonRes] = await Promise.all([
        apiLessonGame(lessonIdNum),
        apiLesson(lessonIdNum),
      ]);
      if (!gameRes?.success) throw new Error('Failed to load game');
      if (!lessonRes?.success) throw new Error('Failed to load lesson');

      setGame(gameRes.game);
      setLessonDifficulty(lessonRes.lesson?.difficulty || '');
    } catch (e) {
      setError(e.response?.data?.message || 'Could not load game.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    reload();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lessonIdNum]);

  useEffect(() => {
    // Reset local game UI when lesson/game changes
    setSubmitted(false);
    setResult(null);
    setQuizAnswers({});
    setDragAnswers({});
    setMatchAnswers({});

    setActiveSlotId(payload?.slots?.[0]?.id || null);
    setActiveLeftId(payload?.leftItems?.[0]?.id || null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lessonIdNum, gameType]);

  const canSubmit = useMemo(() => {
    if (!game) return false;
    if (submitted) return false;

    if (gameType === 'quiz') {
      const qs = payload.questions || [];
      return qs.every((q) => quizAnswers[q.id] !== undefined);
    }

    if (gameType === 'drag_drop') {
      const slots = payload.slots || [];
      return slots.every((s) => dragAnswers[s.id]);
    }

    if (gameType === 'match') {
      const leftItems = payload.leftItems || [];
      return leftItems.every((l) => matchAnswers[l.id]);
    }

    return false;
  }, [game, gameType, submitted, payload, quizAnswers, dragAnswers, matchAnswers]);

  const handleSubmit = async () => {
    try {
      setError('');

      const answers =
        gameType === 'quiz'
          ? (payload.questions || []).map((q) => quizAnswers[q.id])
          : gameType === 'drag_drop'
            ? dragAnswers
            : gameType === 'match'
              ? matchAnswers
              : {};

      const data = await apiLessonGameSubmit(lessonIdNum, answers);
      if (!data?.success) throw new Error(data?.message || 'Submit failed');

      setResult({
        score: data.score,
        maxScore: data.maxScore,
        percentage: data.percentage,
        xpGained: data.xpGained,
        feedback: data.feedback,
      });
      setSubmitted(true);
    } catch (e) {
      setError(e.response?.data?.message || 'Submission failed.');
    }
  };

  const handleRetry = () => {
    setSubmitted(false);
    setResult(null);
    setQuizAnswers({});
    setDragAnswers({});
    setMatchAnswers({});

    setActiveSlotId(payload?.slots?.[0]?.id || null);
    setActiveLeftId(payload?.leftItems?.[0]?.id || null);
  };

  const renderQuiz = () => {
    const questions = payload.questions || [];
    return (
      <div className="game-section">
        {questions.map((q, idx) => (
          <div key={q.id} className="question-card">
            <div className="question-title">
              Question {idx + 1}: {q.question}
            </div>
            <div className="options-grid">
              {(q.options || []).map((opt, optIdx) => (
                <button
                  key={optIdx}
                  className={`option-btn ${quizAnswers[q.id] === optIdx ? 'selected' : ''}`}
                  onClick={() => !submitted && setQuizAnswers((prev) => ({ ...prev, [q.id]: optIdx }))}
                  disabled={submitted}
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
    );
  };

  const renderDragDrop = () => {
    const slots = payload.slots || [];
    const items = payload.items || [];

    const usedItemIds = new Set(Object.values(dragAnswers));
    return (
      <div className="game-section drag-drop">
        <div className="drag-col">
          <h3>Slots</h3>
          <div className="slots-list">
            {slots.map((s) => (
              <button
                key={s.id}
                className={`slot-card ${activeSlotId === s.id ? 'active' : ''} ${
                  dragAnswers[s.id] ? 'filled' : ''
                }`}
                onClick={() => !submitted && setActiveSlotId(s.id)}
                disabled={submitted}
              >
                <div className="slot-label">{s.label}</div>
                <div className="slot-value">
                  {dragAnswers[s.id]
                    ? items.find((i) => i.id === dragAnswers[s.id])?.text || 'Selected'
                    : 'Choose an item'}
                </div>
              </button>
            ))}
          </div>
        </div>

        <div className="drag-col">
          <h3>Items</h3>
          <div className="items-grid">
            {items.map((it) => {
              const assignedToActive = dragAnswers[activeSlotId] === it.id;
              const disabled = submitted || (usedItemIds.has(it.id) && !assignedToActive);
              return (
                <button
                  key={it.id}
                  className={`item-btn ${disabled ? 'disabled' : ''}`}
                  onClick={() => {
                    if (submitted) return;
                    if (!activeSlotId) return;
                    setDragAnswers((prev) => ({ ...prev, [activeSlotId]: it.id }));
                  }}
                  disabled={disabled}
                >
                  {it.text}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    );
  };

  const renderMatch = () => {
    const leftItems = payload.leftItems || [];
    const rightItems = payload.rightItems || [];

    const usedRightIds = new Set(Object.values(matchAnswers));

    return (
      <div className="game-section match">
        <div className="match-col">
          <h3>Left</h3>
          <div className="match-list">
            {leftItems.map((l) => (
              <button
                key={l.id}
                className={`left-card ${activeLeftId === l.id ? 'active' : ''} ${
                  matchAnswers[l.id] ? 'filled' : ''
                }`}
                onClick={() => !submitted && setActiveLeftId(l.id)}
                disabled={submitted}
              >
                <div className="match-left-text">{l.text}</div>
                <div className="match-selected">
                  {matchAnswers[l.id]
                    ? rightItems.find((r) => r.id === matchAnswers[l.id])?.text
                    : 'Pick a pair'}
                </div>
              </button>
            ))}
          </div>
        </div>

        <div className="match-col">
          <h3>Right</h3>
          <div className="match-list">
            {rightItems.map((r) => {
              const disabled =
                submitted || (usedRightIds.has(r.id) && matchAnswers[activeLeftId] !== r.id);

              return (
                <button
                  key={r.id}
                  className={`right-card ${disabled ? 'disabled' : ''}`}
                  disabled={disabled}
                  onClick={() => {
                    if (submitted) return;
                    if (!activeLeftId) return;
                    setMatchAnswers((prev) => ({ ...prev, [activeLeftId]: r.id }));
                  }}
                >
                  {r.text}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="lesson-game">
      <button onClick={() => navigate(-1)} className="back-btn">
        <FaArrowLeft /> Back
      </button>

      <div className="game-shell">
        {loading && <div className="error-message">Loading game...</div>}
        {error && <div className="error-message">{error}</div>}

        {!loading && game && (
          <>
            <div className="game-header">
              <div className="game-type-badge">
                <FaRobot /> {gameType?.replace('_', ' ')}
              </div>
              {lessonDifficulty && (
                <div className="lesson-difficulty-badge">Lesson: {lessonDifficulty}</div>
              )}
              <div className="game-actions">
                {submitted ? (
                  <button className="secondary-btn" onClick={handleRetry}>
                    <FaRedo /> Retry
                  </button>
                ) : (
                  <button className="secondary-btn" onClick={() => reload()}>
                    <FaPlay /> Reload
                  </button>
                )}
              </div>
            </div>

            {!submitted && (
              <div className="game-topbar">
                <div className="hint">Difficulty matches the lesson level. Submit to see feedback.</div>
              </div>
            )}

            {gameType === 'quiz' && renderQuiz()}
            {gameType === 'drag_drop' && renderDragDrop()}
            {gameType === 'match' && renderMatch()}

            {!submitted && (
              <div className="submit-row">
                <button className="primary-btn" disabled={!canSubmit} onClick={handleSubmit}>
                  Submit Answers
                </button>
              </div>
            )}

            {submitted && result && (
              <div className="result-card">
                <div className="result-title">
                  <FaCheckCircle className="check" /> Score: {result.score}/{result.maxScore} ({result.percentage}%)
                </div>
                <div className="result-feedback">{result.feedback}</div>
                <div className="result-xp">+{result.xpGained} XP</div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default LessonGame;

