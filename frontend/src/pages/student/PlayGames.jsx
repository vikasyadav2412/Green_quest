import { useEffect, useState } from 'react';
import GameCard from '../../components/UI/GameCard';
import { useProgress } from '../../contexts/ProgressContext';
import { apiGames } from '../../api/client';
import './PlayGames.css';

const PlayGames = () => {
  const { getGameProgress } = useProgress();
  const [games, setGames] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const data = await apiGames();
        if (!cancelled && data.success) {
          setGames(data.games || []);
        }
      } catch (e) {
        if (!cancelled) setError('Could not load games. Is the API running?');
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const gamesWithProgress = games.map((game) => ({
    ...game,
    progress: getGameProgress(game.id),
  }));

  return (
    <div className="play-games">
      <div className="games-header">
        <h1>Play Games</h1>
        <p>Choose a game to start learning about environmental science</p>
      </div>
      {error && <div className="error-message">{error}</div>}
      <div className="games-grid">
        {gamesWithProgress.map((game) => (
          <GameCard key={game.id} game={game} />
        ))}
      </div>
    </div>
  );
};

export default PlayGames;
