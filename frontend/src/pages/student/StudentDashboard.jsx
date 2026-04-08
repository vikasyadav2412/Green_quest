import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { useProgress } from '../../contexts/ProgressContext';
import StatCard from '../../components/UI/StatCard';
import GameCard from '../../components/UI/GameCard';
import { apiGames, apiLeaderboard, apiDailyChallenges, apiNotifications, apiCompleteDaily } from '../../api/client';
import {
  FaTrophy,
  FaMedal,
  FaBook,
  FaGamepad,
  FaFire,
  FaChartLine,
  FaAward,
  FaBell,
} from 'react-icons/fa';
import './StudentDashboard.css';

const StudentDashboard = () => {
  const { user } = useAuth();
  const { progress, updateStreak, getGameProgress } = useProgress();
  const [games, setGames] = useState([]);
  const [leaderboard, setLeaderboard] = useState([]);
  const [daily, setDaily] = useState([]);
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    updateStreak();
  }, [updateStreak]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [g, lb, d, n] = await Promise.all([
          apiGames(),
          apiLeaderboard(8),
          apiDailyChallenges(),
          apiNotifications(),
        ]);
        if (!cancelled) {
          if (g.success) setGames(g.games || []);
          if (lb.success) setLeaderboard(lb.leaderboard || []);
          if (d.success) setDaily(d.challenges || []);
          if (n.success) setNotifications((n.notifications || []).slice(0, 4));
        }
      } catch (e) {
        console.error(e);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const stats = [
    { icon: FaTrophy, title: 'Total XP Earned', value: progress.totalXP.toLocaleString(), color: '#f59e0b' },
    { icon: FaMedal, title: 'Badges Unlocked', value: progress.badges.length.toString(), color: '#8b5cf6' },
    { icon: FaBook, title: 'Units Completed', value: progress.unitsCompleted.toString(), color: '#3b82f6' },
    { icon: FaGamepad, title: 'Games Played', value: progress.gamesPlayed.toString(), color: '#10b981' },
  ];

  const gamesWithProgress = games.map((game) => ({
    ...game,
    progress: getGameProgress(game.id),
  }));

  const leaderboardRows = leaderboard.length
    ? leaderboard.map((e) => ({
        rank: e.rank,
        name: e.name,
        xp: e.xp ?? e.total_score,
        isYou: e.userId === user?.id,
      }))
    : [{ rank: 1, name: user?.name || 'You', xp: progress.totalXP, isYou: true }];

  const analytics = {
    strong: ['Resource Management', 'Ecosystem Basics'],
    improve: ['Pollution Control', 'Environmental Laws'],
    suggested: ['Pollution Lab', 'Law Courtroom'],
  };

  const handleDailyComplete = async (id) => {
    try {
      await apiCompleteDaily(id);
      const d = await apiDailyChallenges();
      if (d.success) setDaily(d.challenges || []);
    } catch (e) {
      console.error(e);
    }
  };

  const firstDaily = daily[0];

  return (
    <div className="student-dashboard">
      <div className="dashboard-header">
        <div className="welcome-section">
          <h1>Welcome, {user?.name || 'Student'}! 🌿</h1>
          <p>Ready to level up your eco-skills today?</p>
        </div>
        <div className="header-stats">
          <div className="level-badge">
            <span>Level {Math.floor(progress.totalXP / 500) + 1}</span>
          </div>
          <div className="streak-badge">
            <FaFire /> Day {progress.currentStreak} streak
          </div>
        </div>
      </div>

      <div className="stats-grid">
        {stats.map((stat, idx) => (
          <StatCard key={idx} {...stat} />
        ))}
      </div>

      <div className="continue-learning">
        <h2>Continue Learning</h2>
        <div className="continue-cards">
          <div className="continue-card">
            <FaGamepad className="continue-icon" />
            <div>
              <h3>Play Games</h3>
              <p>Jump back into environmental games</p>
            </div>
            <Link to="/student/games" className="continue-btn">
              Resume →
            </Link>
          </div>
          <div className="continue-card">
            <FaBook className="continue-icon" />
            <div>
              <h3>My Courses</h3>
              <p>Continue your chapter lessons</p>
            </div>
            <Link to="/student/courses" className="continue-btn">
              Start →
            </Link>
          </div>
        </div>
      </div>

      <div className="games-section">
        <h2>Game Modules</h2>
        <div className="games-grid">
          {gamesWithProgress.map((game) => (
            <GameCard key={game.id} game={game} />
          ))}
        </div>
      </div>

      <div className="missions-section">
        <h2>Daily Challenge</h2>
        <div className="missions-grid">
          {firstDaily ? (
            <div className="mission-card">
              <h3>{firstDaily.title}</h3>
              <p>{firstDaily.description}</p>
              <span className="mission-reward">Reward: {firstDaily.points} XP</span>
              {firstDaily.completed ? (
                <button className="mission-btn" disabled>
                  Completed
                </button>
              ) : (
                <button className="mission-btn" type="button" onClick={() => handleDailyComplete(firstDaily.id)}>
                  Complete
                </button>
              )}
            </div>
          ) : (
            <div className="mission-card">
              <p>No daily challenge for today.</p>
            </div>
          )}
        </div>
      </div>

      <div className="leaderboard-section">
        <h2>Leaderboard Preview</h2>
        <div className="leaderboard-card">
          <div className="leaderboard-header">
            <span>Leaderboard</span>
            <Link to="/student/leaderboard" className="view-all">
              View Full →
            </Link>
          </div>
          <div className="leaderboard-list">
            {leaderboardRows.map((entry) => (
              <div key={entry.rank + entry.name} className={`leaderboard-item ${entry.isYou ? 'you' : ''}`}>
                <span className="rank">#{entry.rank}</span>
                <span className="name">{entry.name}</span>
                <span className="xp">{entry.xp} XP</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="analytics-section">
        <h2>Learning Insights</h2>
        <div className="analytics-grid">
          <div className="analytics-card">
            <FaChartLine className="analytics-icon" />
            <h3>Strong Areas</h3>
            <ul>
              {analytics.strong.map((area, idx) => (
                <li key={idx}>{area}</li>
              ))}
            </ul>
          </div>
          <div className="analytics-card">
            <FaChartLine className="analytics-icon" />
            <h3>Areas to Improve</h3>
            <ul>
              {analytics.improve.map((area, idx) => (
                <li key={idx}>{area}</li>
              ))}
            </ul>
          </div>
          <div className="analytics-card">
            <FaGamepad className="analytics-icon" />
            <h3>Suggested Games</h3>
            <ul>
              {analytics.suggested.map((game, idx) => (
                <li key={idx}>{game}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      <div className="certificates-section">
        <h2>Achievements</h2>
        <div className="certificates-grid">
          {progress.badges.length === 0 ? (
            <p>Complete lessons and earn XP to unlock badges.</p>
          ) : (
            progress.badges.map((b) => (
              <div key={b} className="certificate-card">
                <FaAward className="certificate-icon" />
                <h3>{b}</h3>
              </div>
            ))
          )}
        </div>
      </div>

      <div className="notifications-section">
        <h2>Notifications</h2>
        <div className="notifications-list">
          {notifications.length === 0 ? (
            <p className="notification-item">You&apos;re all caught up.</p>
          ) : (
            notifications.map((n) => (
              <div key={n.id} className="notification-item">
                <FaBell className="notification-icon" />
                <div>
                  <h4>{n.title}</h4>
                  <p>{n.body}</p>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default StudentDashboard;
