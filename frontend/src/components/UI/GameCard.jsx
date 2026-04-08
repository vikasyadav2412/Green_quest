import { Link } from 'react-router-dom';
import './GameCard.css';

const GameCard = ({ game }) => {
  const difficultyColors = {
    Easy: '#22c55e',
    Medium: '#f59e0b',
    Hard: '#ef4444',
  };

  return (
    <Link to={`/student/games/${game.id}`} className="game-card hover-lift animate-scale-in">
      <div className="game-image">
        <div className="game-icon animate-float">{game.icon}</div>
        <div className="game-overlay"></div>
      </div>
      <div className="game-content">
        <h3 className="game-title">{game.name}</h3>
        <p className="game-description">{game.description}</p>
        <div className="game-footer">
          <div className="game-progress">
            <div className="progress-bar">
              <div 
                className="progress-fill" 
                style={{ width: `${game.progress}%` }}
              ></div>
            </div>
            <span className="progress-text">{game.progress}% Complete</span>
          </div>
          <span 
            className="difficulty-badge"
            style={{ backgroundColor: difficultyColors[game.difficulty] }}
          >
            {game.difficulty}
          </span>
        </div>
        <button className="play-btn">Play Now →</button>
      </div>
    </Link>
  );
};

export default GameCard;

