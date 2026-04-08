import { FaFileAlt, FaUsers, FaTrophy, FaChartLine } from 'react-icons/fa';
import './Reports.css';

const Reports = () => {
  const dailyStats = {
    activeUsers: 1245,
    newRegistrations: 45,
    gamesPlayed: 320,
    totalXP: 125000,
  };

  const systemLogs = [
    { time: '2024-01-15 10:30', type: 'info', message: 'System backup completed successfully' },
    { time: '2024-01-15 09:15', type: 'warning', message: 'High server load detected' },
    { time: '2024-01-15 08:00', type: 'info', message: 'Daily maintenance completed' },
  ];

  return (
    <div className="reports-page">
      <h1>
        <FaFileAlt /> Reports
      </h1>

      <div className="reports-sections">
        <div className="reports-section">
          <h2>Daily Active Users</h2>
          <div className="stats-grid">
            <div className="stat-card">
              <FaUsers className="stat-icon" />
              <div>
                <h3>Active Users</h3>
                <p className="stat-value">{dailyStats.activeUsers.toLocaleString()}</p>
              </div>
            </div>
            <div className="stat-card">
              <FaUsers className="stat-icon" />
              <div>
                <h3>New Registrations</h3>
                <p className="stat-value">{dailyStats.newRegistrations}</p>
              </div>
            </div>
            <div className="stat-card">
              <FaTrophy className="stat-icon" />
              <div>
                <h3>Games Played</h3>
                <p className="stat-value">{dailyStats.gamesPlayed}</p>
              </div>
            </div>
            <div className="stat-card">
              <FaChartLine className="stat-icon" />
              <div>
                <h3>Total XP Earned</h3>
                <p className="stat-value">{dailyStats.totalXP.toLocaleString()}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="reports-section">
          <h2>Scores Summary</h2>
          <div className="scores-table">
            <table>
              <thead>
                <tr>
                  <th>Game</th>
                  <th>Total Plays</th>
                  <th>Avg. Score</th>
                  <th>Top Score</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>Resource Tycoon</td>
                  <td>1,450</td>
                  <td>2,250</td>
                  <td>3,800</td>
                </tr>
                <tr>
                  <td>Pollution Lab</td>
                  <td>1,200</td>
                  <td>1,800</td>
                  <td>2,900</td>
                </tr>
                <tr>
                  <td>Ecosystem Builder</td>
                  <td>980</td>
                  <td>3,000</td>
                  <td>4,200</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <div className="reports-section">
          <h2>System Logs</h2>
          <div className="logs-list">
            {systemLogs.map((log, idx) => (
              <div key={idx} className={`log-item ${log.type}`}>
                <span className="log-time">{log.time}</span>
                <span className={`log-type ${log.type}`}>{log.type}</span>
                <span className="log-message">{log.message}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Reports;

