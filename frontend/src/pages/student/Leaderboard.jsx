import { useEffect, useState } from 'react';
import { FaTrophy, FaMedal, FaAward } from 'react-icons/fa';
import { useAuth } from '../../contexts/AuthContext';
import { apiLeaderboard, apiSchools } from '../../api/client';
import { getSocket } from '../../api/socket';
import './Leaderboard.css';

const Leaderboard = () => {
  const { user, token } = useAuth();
  const [classLeaderboard, setClassLeaderboard] = useState([]);
  const [schoolLeaderboard, setSchoolLeaderboard] = useState([]);

  const load = async () => {
    try {
      const lb = await apiLeaderboard(50);
      if (lb.success) {
        setClassLeaderboard(
          (lb.leaderboard || []).map((e) => {
            const uid = e.user_id ?? e.userId ?? e.id;
            const pts =
              Number(e.total_score ?? e.score ?? e.points ?? e.xp ?? e.totalPoints ?? 0) || 0;
            return {
              rank: e.rank,
              name: e.username ?? e.name ?? 'Student',
              xp: pts,
              streak: Number(e.streak ?? e.streak_count ?? 0) || 0,
              completed: Number(e.completed_lessons ?? e.completedTopics ?? 0) || 0,
              isYou: user?.id != null && Number(uid) === Number(user.id),
            };
          })
        );
      }
      const sch = await apiSchools();
      if (sch.success) {
        const sorted = [...(sch.schools || [])].sort((a, b) => {
          const ax = (a.students || 0) * 100 + (a.teachers || 0) * 50;
          const bx = (b.students || 0) * 100 + (b.teachers || 0) * 50;
          return bx - ax;
        });
        setSchoolLeaderboard(
          sorted.slice(0, 10).map((s, i) => ({
            rank: i + 1,
            name: s.name,
            xp: s.students * 200,
            students: s.students,
            isYou: false,
          }))
        );
      }
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    load();
  }, [user?.id]);

  useEffect(() => {
    if (!token) return undefined;
    const socket = getSocket(token);
    const onRefresh = () => load();
    socket.on('leaderboard:refresh', onRefresh);
    return () => socket.off('leaderboard:refresh', onRefresh);
  }, [token]);

  return (
    <div className="leaderboard-page">
      <h1>Leaderboards</h1>

      <div className="leaderboard-tabs">
        <button type="button" className="tab active">
          Class
        </button>
        <button type="button" className="tab">
          School
        </button>
        <button type="button" className="tab">
          National
        </button>
      </div>

      <div className="leaderboard-section">
        <h2>XP Leaderboard</h2>
        <div className="leaderboard-card">
          <div className="leaderboard-header-row">
            <span>Rank</span>
            <span>Name</span>
            <span>Score</span>
            <span>Streak</span>
            <span>Lessons</span>
          </div>
          <div className="leaderboard-list">
            {classLeaderboard.map((entry) => (
              <div key={entry.rank + entry.name} className={`leaderboard-row ${entry.isYou ? 'you' : ''}`}>
                <span className="rank">#{entry.rank}</span>
                <span className="name">
                  {entry.name}
                  {entry.isYou && <span className="you-badge">You</span>}
                </span>
                <span className="xp">{Number(entry.xp || 0).toLocaleString()}</span>
                <span className="xp">{Number(entry.streak || 0)}</span>
                <span className="xp">{Number(entry.completed || 0)}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="leaderboard-section">
        <h2>School Leaderboard (by activity)</h2>
        <div className="leaderboard-card">
          <div className="leaderboard-header-row">
            <span>Rank</span>
            <span>School</span>
            <span>Score</span>
            <span>Students</span>
          </div>
          <div className="leaderboard-list">
            {schoolLeaderboard.map((entry) => (
              <div key={entry.rank + entry.name} className={`leaderboard-row ${entry.isYou ? 'you' : ''}`}>
                <span className="rank">#{entry.rank}</span>
                <span className="name">{entry.name}</span>
                <span className="xp">{Number(entry.xp).toLocaleString()}</span>
                <span className="achievement">{entry.students} students</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="rewards-section">
        <h2>Rewards</h2>
        <div className="rewards-grid">
          <div className="reward-card">
            <FaMedal className="reward-icon" style={{ color: '#fbbf24' }} />
            <h3>Top Performer</h3>
            <p>Reach top 3 on the leaderboard</p>
          </div>
          <div className="reward-card">
            <FaAward className="reward-icon" style={{ color: '#8b5cf6' }} />
            <h3>Consistency Champion</h3>
            <p>Maintain a long login streak</p>
          </div>
          <div className="reward-card">
            <FaTrophy className="reward-icon" style={{ color: '#10b981' }} />
            <h3>XP Master</h3>
            <p>Earn 5,000+ XP</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Leaderboard;
