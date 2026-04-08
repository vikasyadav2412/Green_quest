import { Link, useLocation } from 'react-router-dom';
import { 
  FaHome, FaBook, FaGamepad, FaTrophy, FaChartLine, 
  FaUser, FaUsers, FaUpload, FaProjectDiagram, 
  FaChartBar, FaCog, FaSchool, FaUserTie, FaFileAlt
} from 'react-icons/fa';
import './Sidebar.css';

const Sidebar = ({ userType }) => {
  const location = useLocation();

  const studentMenu = [
    { path: '/student/dashboard', label: 'Dashboard', icon: FaHome },
    { path: '/student/courses', label: 'My Courses', icon: FaBook },
    { path: '/student/games', label: 'Play Games', icon: FaGamepad },
    { path: '/student/missions', label: 'Missions & Challenges', icon: FaTrophy },
    { path: '/student/leaderboard', label: 'Leaderboard', icon: FaTrophy },
    { path: '/student/progress', label: 'Progress & Analytics', icon: FaChartLine },
    { path: '/student/profile', label: 'Profile', icon: FaUser },
  ];

  const teacherMenu = [
    { path: '/teacher/dashboard', label: 'Dashboard', icon: FaHome },
    { path: '/teacher/students', label: 'Manage Students', icon: FaUsers },
    { path: '/teacher/upload', label: 'Upload Content', icon: FaUpload },
    { path: '/teacher/projects', label: 'Create Projects', icon: FaProjectDiagram },
    { path: '/teacher/analytics', label: 'Analytics', icon: FaChartBar },
  ];

  const adminMenu = [
    { path: '/admin/dashboard', label: 'Dashboard', icon: FaHome },
    { path: '/admin/schools', label: 'Manage Schools', icon: FaSchool },
    { path: '/admin/teachers', label: 'Manage Teachers', icon: FaUserTie },
    { path: '/admin/students', label: 'Manage Students', icon: FaUsers },
    { path: '/admin/games', label: 'Manage Game Content', icon: FaGamepad },
    { path: '/admin/settings', label: 'Website Settings', icon: FaCog },
    { path: '/admin/reports', label: 'Reports', icon: FaFileAlt },
  ];

  const menuItems = userType === 'student' ? studentMenu : 
                   userType === 'teacher' ? teacherMenu : adminMenu;

  return (
    <aside className="sidebar">
      <nav className="sidebar-nav">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.path;
          return (
            <Link
              key={item.path}
              to={item.path}
              className={`sidebar-item ${isActive ? 'active' : ''}`}
            >
              <Icon className="sidebar-icon" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </aside>
  );
};

export default Sidebar;

