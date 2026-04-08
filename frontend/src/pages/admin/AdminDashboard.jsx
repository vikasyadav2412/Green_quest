import { FaSchool, FaUserTie, FaUsers, FaGamepad } from 'react-icons/fa';
import StatCard from '../../components/UI/StatCard';
import './AdminDashboard.css';

const AdminDashboard = () => {
  const stats = [
    { icon: FaSchool, title: 'Total Schools', value: '24', color: '#3b82f6' },
    { icon: FaUserTie, title: 'Total Teachers', value: '156', color: '#10b981' },
    { icon: FaUsers, title: 'Total Students', value: '3,450', color: '#f59e0b' },
    { icon: FaGamepad, title: 'Active Games', value: '6', color: '#8b5cf6' },
  ];

  const recentActivity = [
    { type: 'school', message: 'New school "Green Valley Academy" registered', time: '2 hours ago' },
    { type: 'teacher', message: '5 new teachers joined', time: '5 hours ago' },
    { type: 'student', message: '120 new students registered', time: '1 day ago' },
  ];

  return (
    <div className="admin-dashboard">
      <h1>Admin Dashboard</h1>
      
      <div className="stats-grid">
        {stats.map((stat, idx) => (
          <StatCard key={idx} {...stat} />
        ))}
      </div>

      <div className="dashboard-content">
        <div className="content-section">
          <h2>Recent Activity</h2>
          <div className="activity-list">
            {recentActivity.map((activity, idx) => (
              <div key={idx} className="activity-item">
                <div className="activity-icon">
                  {activity.type === 'school' && <FaSchool />}
                  {activity.type === 'teacher' && <FaUserTie />}
                  {activity.type === 'student' && <FaUsers />}
                </div>
                <div className="activity-content">
                  <p>{activity.message}</p>
                  <span>{activity.time}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="content-section">
          <h2>Quick Actions</h2>
          <div className="quick-actions">
            <button className="action-btn">Manage Schools</button>
            <button className="action-btn">Manage Teachers</button>
            <button className="action-btn">Manage Students</button>
            <button className="action-btn">View Reports</button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;

