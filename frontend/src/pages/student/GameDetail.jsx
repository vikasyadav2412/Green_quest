import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { FaPlay, FaTrophy, FaChartLine, FaArrowLeft } from 'react-icons/fa';
import { useProgress } from '../../contexts/ProgressContext';
import { apiGameBySlug } from '../../api/client';
import ResourceTycoon from './ResourceTycoon';
import './GameDetail.css';

const GameDetail = () => {
  const { gameId } = useParams();
  const navigate = useNavigate();
  const { progress, getGameProgress } = useProgress();
  const [playMode, setPlayMode] = useState(false);
  const [game, setGame] = useState(null);
  const [loadError, setLoadError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setLoadError('');
    (async () => {
      try {
        const data = await apiGameBySlug(gameId);
        if (!cancelled && data.success) {
          setGame(data.game);
        } else if (!cancelled) {
          setLoadError('Game not found');
        }
      } catch {
        if (!cancelled) setLoadError('Could not load game');
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [gameId]);

  if (loading) {
    return (
      <div className="game-detail">
        <div className="error-message">Loading...</div>
      </div>
    );
  }

  if (loadError || !game) {
    return (
      <div className="game-detail">
        <div className="error-message">{loadError || 'Game not found'}</div>
      </div>
    );
  }

  if (gameId === 'resource-tycoon' && playMode) {
    return <ResourceTycoon />;
  }

  const gameProgress = progress.gameProgress[gameId] || {};
  const progressPercent = getGameProgress(gameId);

  return (
    <div className="game-detail">
      <button onClick={() => navigate('/student/games')} className="back-btn">
        <FaArrowLeft /> Back to Games
      </button>
      <div className="game-header">
        <div className="game-icon-large">{game.icon}</div>
        <div>
          <h1>{game.name}</h1>
          <p>{game.description}</p>
          <div className="game-meta">
            <span className="difficulty-badge">{game.difficulty}</span>
            <span className="category-badge">{game.category}</span>
          </div>
        </div>
      </div>
      <div className="game-content">
        <div className="game-instructions">
          <h2>How to Play</h2>
          <ul>
            {(game.instructions || []).map((instruction, idx) => (
              <li key={idx}>{instruction}</li>
            ))}
          </ul>
          <div className="game-progress-info">
            <div className="progress-bar-container">
              <div className="progress-bar" style={{ width: `${progressPercent}%` }}></div>
            </div>
            <span>Progress: {Math.round(progressPercent)}%</span>
          </div>
          <button
            className="play-game-btn"
            onClick={() => {
              if (gameId === 'resource-tycoon') {
                setPlayMode(true);
              } else {
                alert('This game is coming soon! Resource Tycoon is available to play now.');
              }
            }}
          >
            <FaPlay /> {gameId === 'resource-tycoon' ? 'Start Playing' : 'Coming Soon'}
          </button>
        </div>
        <div className="game-stats">
          <div className="stat-item">
            <FaTrophy />
            <div>
              <span className="stat-label">Best Score</span>
              <span className="stat-value">{gameProgress.bestScore?.toLocaleString() || '0'}</span>
            </div>
          </div>
          <div className="stat-item">
            <FaChartLine />
            <div>
              <span className="stat-label">Total Plays</span>
              <span className="stat-value">{gameProgress.plays || 0}</span>
            </div>
          </div>
          <div className="stat-item">
            <FaChartLine />
            <div>
              <span className="stat-label">Current Level</span>
              <span className="stat-value">{gameProgress.currentLevel || 1}</span>
            </div>
          </div>
          <div className="stat-item">
            <FaTrophy />
            <div>
              <span className="stat-label">XP Reward</span>
              <span className="stat-value">{game.xpReward} XP</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default GameDetail;
