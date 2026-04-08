import { FaChartLine, FaTrophy, FaGamepad, FaBook } from 'react-icons/fa';
import { useProgress } from '../../contexts/ProgressContext';
import './Progress.css';

const Progress = () => {
  const { progress, loading } = useProgress();

  const gameRows = Object.entries(progress.gameProgress || {}).map(([slug, g]) => ({
    game: slug,
    bestScore: g.bestScore ?? g.score ?? 0,
    plays: g.plays ?? 0,
    level: g.currentLevel ?? 1,
  }));

  const quizRows = Object.entries(progress.quizScores || {}).map(([id, q]) => ({
    id,
    score: q.score,
    total: q.totalQuestions,
    pct: q.percentage,
  }));

  const overall =
    progress.chapterProgress && Object.keys(progress.chapterProgress).length
      ? Math.min(
          100,
          Math.round(
            (Object.keys(progress.chapterProgress).length /
              Math.max(1, progress.unitsCompleted + 2)) *
              100
          )
        )
      : Math.min(100, Math.floor(progress.totalXP / 200));

  return (
    <div className="progress-page">
      <h1>Progress & Analytics</h1>
      {loading && <p>Syncing...</p>}

      <div className="progress-stats">
        <div className="stat-box">
          <FaChartLine className="stat-icon" />
          <div>
            <h3>Overall Progress</h3>
            <p className="stat-value">{overall}%</p>
          </div>
        </div>
        <div className="stat-box">
          <FaTrophy className="stat-icon" />
          <div>
            <h3>Total XP</h3>
            <p className="stat-value">{progress.totalXP.toLocaleString()}</p>
          </div>
        </div>
        <div className="stat-box">
          <FaGamepad className="stat-icon" />
          <div>
            <h3>Games Tracked</h3>
            <p className="stat-value">{gameRows.length}</p>
          </div>
        </div>
        <div className="stat-box">
          <FaBook className="stat-icon" />
          <div>
            <h3>Units Completed</h3>
            <p className="stat-value">{progress.unitsCompleted}</p>
          </div>
        </div>
      </div>

      <div className="score-history-section">
        <h2>Game activity</h2>
        <div className="score-history-card">
          <table className="score-table">
            <thead>
              <tr>
                <th>Game</th>
                <th>Best score</th>
                <th>Plays</th>
                <th>Level</th>
              </tr>
            </thead>
            <tbody>
              {gameRows.length === 0 ? (
                <tr>
                  <td colSpan={4} style={{ textAlign: 'center' }}>
                    Play a game to see stats here.
                  </td>
                </tr>
              ) : (
                gameRows.map((entry) => (
                  <tr key={entry.game}>
                    <td>{entry.game}</td>
                    <td className="score-value">{entry.bestScore.toLocaleString()}</td>
                    <td>{entry.plays}</td>
                    <td>{entry.level}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="game-performance-section">
        <h2>Quiz results</h2>
        <div className="performance-grid">
          {quizRows.length === 0 ? (
            <p>Complete quizzes in lessons to see results.</p>
          ) : (
            quizRows.map((q) => (
              <div key={q.id} className="performance-card">
                <h3>Quiz {q.id}</h3>
                <p>
                  {q.score}/{q.total} ({q.pct}%)
                </p>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default Progress;
