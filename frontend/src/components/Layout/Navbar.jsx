import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { FaLeaf, FaUser, FaSignOutAlt } from 'react-icons/fa';
import './Navbar.css';

const Navbar = () => {
  const { user, userType, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <Link to="/" className="navbar-logo">
          <FaLeaf className="logo-icon" />
          <span>GreenQuest Edu</span>
        </Link>
        
        <div className="navbar-menu">
          {user ? (
            <>
              <Link to={`/${userType}/dashboard`} className="nav-link">
                Dashboard
              </Link>
              <div className="user-menu">
                <FaUser className="user-icon" />
                <span>{user.name}</span>
                <button onClick={handleLogout} className="logout-btn">
                  <FaSignOutAlt /> Logout
                </button>
              </div>
            </>
          ) : (
            <>
              <Link to="/login/student" className="nav-link">Login</Link>
              <Link to="/register" className="nav-link register-btn">Get Started</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;

