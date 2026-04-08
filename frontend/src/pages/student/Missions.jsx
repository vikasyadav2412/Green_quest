import { useEffect, useState } from 'react';
import { FaTrophy, FaFire, FaCalendarAlt } from 'react-icons/fa';
import { useProgress } from '../../contexts/ProgressContext';
import { useAuth } from '../../contexts/AuthContext';
import { apiDailyChallenges, apiCompleteDaily } from '../../api/client';
import './Missions.css';

const Missions = () => {
  const { progress } = useProgress();
  const { token } = useAuth();
  const [daily, setDaily] = useState([]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const d = await apiDailyChallenges();
        if (!cancelled && d.success) setDaily(d.challenges || []);
      } catch {
        /* ignore */
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const complete = async (id) => {
    if (!token) return;
    try {
      await apiCompleteDaily(id);
      const d = await apiDailyChallenges();
      if (d.success) setDaily(d.challenges || []);
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="missions-page">
      <h1>Missions & Challenges</h1>

      <div className="streak-section">
        <div className="streak-card">
          <FaFire className="streak-icon" />
          <div>
            <h2>Current Streak</h2>
            <p className="streak-count">{progress.currentStreak} days 🔥</p>
            <span className="streak-record">Longest: {progress.longestStreak} days</span>
          </div>
        </div>
      </div>

      <div className="missions-section">
        <h2>
          <FaCalendarAlt /> Daily challenge (from server)
        </h2>
        <div className="missions-grid">
          {daily.length === 0 ? (
            <p>No daily challenge for today.</p>
          ) : (
            daily.map((mission) => (
              <div
                key={mission.id}
                className={`mission-card ${mission.completed ? 'completed' : ''}`}
              >
                <div className="mission-header">
                  <h3>{mission.title}</h3>
                  {mission.completed && <span className="completed-badge">✓ Completed</span>}
                </div>
                <p>{mission.description}</p>
                <div className="mission-footer">
                  <span className="mission-reward">Reward: {mission.points} XP</span>
                  <button
                    type="button"
                    className="mission-btn"
                    disabled={mission.completed}
                    onClick={() => complete(mission.id)}
                  >
                    {mission.completed ? 'Completed' : 'Complete'}
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      <div className="challenges-section">
        <h2>
          <FaTrophy /> Your badges
        </h2>
        <div className="challenges-grid">
          {(progress.badges || []).length === 0 ? (
            <p>Earn XP to unlock achievements.</p>
          ) : (
            progress.badges.map((b) => (
              <div key={b} className="challenge-card">
                <h3>{b}</h3>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default Missions;
