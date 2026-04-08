import { useState, useEffect } from 'react';
import { useProgress } from '../../contexts/ProgressContext';
import { useAuth } from '../../contexts/AuthContext';
import { FaCoins, FaLeaf, FaChartLine } from 'react-icons/fa';
import './ResourceTycoon.css';

const ResourceTycoon = () => {
  const { playGame } = useProgress();
  const { user } = useAuth();
  const [level, setLevel] = useState(1);
  const [money, setMoney] = useState(1000);
  const [resources, setResources] = useState({
    trees: 100,
    water: 100,
    minerals: 100,
  });
  const [environment, setEnvironment] = useState({
    airQuality: 100,
    biodiversity: 100,
    sustainability: 100,
  });
  const [buildings, setBuildings] = useState([]);
  const [score, setScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [message, setMessage] = useState('');

  const buildingTypes = [
    { id: 'factory', name: 'Factory', cost: 500, income: 100, envImpact: -10, resourceUse: { trees: -5, water: -10 } },
    { id: 'solar', name: 'Solar Farm', cost: 800, income: 50, envImpact: 5, resourceUse: { trees: 0, water: 0 } },
    { id: 'recycle', name: 'Recycling Center', cost: 600, income: 30, envImpact: 8, resourceUse: { trees: 2, water: 0 } },
    { id: 'forest', name: 'Forest Reserve', cost: 300, income: 0, envImpact: 15, resourceUse: { trees: 20, water: -5 } },
  ];

  useEffect(() => {
    const interval = setInterval(() => {
      // Calculate income
      const totalIncome = buildings.reduce((sum, b) => {
        const building = buildingTypes.find(bt => bt.id === b.type);
        return sum + (building?.income || 0);
      }, 0);
      setMoney(prev => prev + totalIncome);

      // Update environment
      setEnvironment(prev => ({
        airQuality: Math.max(0, Math.min(100, prev.airQuality + buildings.reduce((sum, b) => {
          const building = buildingTypes.find(bt => bt.id === b.type);
          return sum + (building?.envImpact || 0) * 0.1;
        }, 0))),
        biodiversity: Math.max(0, Math.min(100, prev.biodiversity + (prev.airQuality > 50 ? 0.1 : -0.2))),
        sustainability: (prev.airQuality + prev.biodiversity) / 2,
      }));

      // Update resources
      setResources(prev => ({
        trees: Math.max(0, Math.min(100, prev.trees + buildings.reduce((sum, b) => {
          const building = buildingTypes.find(bt => bt.id === b.type);
          return sum + (building?.resourceUse?.trees || 0) * 0.1;
        }, 0))),
        water: Math.max(0, Math.min(100, prev.water + buildings.reduce((sum, b) => {
          const building = buildingTypes.find(bt => bt.id === b.type);
          return sum + (building?.resourceUse?.water || 0) * 0.1;
        }, 0))),
        minerals: Math.max(0, prev.minerals - 0.5),
      }));

      // Calculate score
      const newScore = Math.round(
        money * 0.1 +
        environment.sustainability * 10 +
        (resources.trees + resources.water + resources.minerals) * 2
      );
      setScore(newScore);

      // Check game over conditions
      if (environment.airQuality <= 0 || resources.trees <= 0 || resources.water <= 0) {
        setGameOver(true);
        setMessage('Game Over! Environment collapsed. Try to balance economy and ecology!');
      }

      // Check level completion
      if (score >= level * 2000 && level < 5) {
        setMessage(`Level ${level} Complete! Moving to next level...`);
        setTimeout(() => {
          setLevel(prev => prev + 1);
          setMoney(1000 + level * 500);
          setResources({ trees: 100, water: 100, minerals: 100 });
          setEnvironment({ airQuality: 100, biodiversity: 100, sustainability: 100 });
          setBuildings([]);
          setMessage('');
        }, 2000);
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [buildings, level, score, money, environment, resources]);

  const buyBuilding = (buildingType) => {
    const building = buildingTypes.find(bt => bt.id === buildingType);
    if (money >= building.cost) {
      setMoney(prev => prev - building.cost);
      setBuildings(prev => [...prev, { id: Date.now(), type: buildingType }]);
      setMessage(`Built ${building.name}!`);
      setTimeout(() => setMessage(''), 2000);
    } else {
      setMessage('Not enough money!');
      setTimeout(() => setMessage(''), 2000);
    }
  };

  const handleGameComplete = async () => {
    const finalScore = score;
    const xpReward = 50 * level;
    await playGame('resource-tycoon', finalScore, level, { completed: true, xpReward });
    setMessage(`Game Complete! Earned ${xpReward} XP`);
  };

  if (gameOver) {
    return (
      <div className="game-container">
        <div className="game-over">
          <h2>Game Over!</h2>
          <p>{message}</p>
          <p>Final Score: {score.toLocaleString()}</p>
          <button onClick={() => window.location.reload()} className="restart-btn">
            Play Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="game-container">
      <div className="game-header">
        <h1>Resource Tycoon - Level {level}</h1>
        <div className="game-stats-bar">
          <div className="stat-item">
            <FaCoins /> Money: ${money.toLocaleString()}
          </div>
          <div className="stat-item">
            <FaLeaf /> Score: {score.toLocaleString()}
          </div>
          <div className="stat-item">
            <FaChartLine /> Sustainability: {Math.round(environment.sustainability)}%
          </div>
        </div>
      </div>

      {message && <div className="game-message">{message}</div>}

      <div className="game-content">
        <div className="resources-panel">
          <h2>Resources</h2>
          <div className="resource-bar">
            <span>Trees: {Math.round(resources.trees)}%</span>
            <div className="bar">
              <div className="bar-fill trees" style={{ width: `${resources.trees}%` }}></div>
            </div>
          </div>
          <div className="resource-bar">
            <span>Water: {Math.round(resources.water)}%</span>
            <div className="bar">
              <div className="bar-fill water" style={{ width: `${resources.water}%` }}></div>
            </div>
          </div>
          <div className="resource-bar">
            <span>Minerals: {Math.round(resources.minerals)}%</span>
            <div className="bar">
              <div className="bar-fill minerals" style={{ width: `${resources.minerals}%` }}></div>
            </div>
          </div>
        </div>

        <div className="environment-panel">
          <h2>Environment</h2>
          <div className="env-bar">
            <span>Air Quality: {Math.round(environment.airQuality)}%</span>
            <div className="bar">
              <div className="bar-fill air" style={{ width: `${environment.airQuality}%` }}></div>
            </div>
          </div>
          <div className="env-bar">
            <span>Biodiversity: {Math.round(environment.biodiversity)}%</span>
            <div className="bar">
              <div className="bar-fill bio" style={{ width: `${environment.biodiversity}%` }}></div>
            </div>
          </div>
        </div>

        <div className="buildings-panel">
          <h2>Buildings ({buildings.length})</h2>
          <div className="buildings-grid">
            {buildingTypes.map(building => (
              <div key={building.id} className="building-card">
                <h3>{building.name}</h3>
                <p>Cost: ${building.cost}</p>
                <p>Income: ${building.income}/sec</p>
                <p>Env Impact: {building.envImpact > 0 ? '+' : ''}{building.envImpact}</p>
                <button
                  onClick={() => buyBuilding(building.id)}
                  disabled={money < building.cost}
                  className="buy-btn"
                >
                  Buy
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      {level >= 5 && score >= level * 2000 && (
        <div className="game-complete">
          <h2>Congratulations! You completed all levels!</h2>
          <button onClick={handleGameComplete} className="complete-btn">
            Claim Rewards
          </button>
        </div>
      )}
    </div>
  );
};

export default ResourceTycoon;

