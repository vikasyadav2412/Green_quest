import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { apiLogin } from '../../api/client';
import { validateEmail, checkEmailFormat } from '../../utils/validation';
import { FaLeaf, FaShieldAlt, FaGoogle, FaFacebook, FaCheckCircle, FaExclamationCircle } from 'react-icons/fa';
import './Auth.css';

const AdminLogin = () => {
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [emailStatus, setEmailStatus] = useState({ status: 'empty', message: '' });
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleEmailChange = (e) => {
    const email = e.target.value;
    setFormData({ ...formData, email });
    const status = checkEmailFormat(email);
    setEmailStatus(status);
    if (error) setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    
    // Validate email
    const emailValidation = validateEmail(formData.email);
    if (!emailValidation.valid) {
      setError(emailValidation.message);
      return;
    }

    setLoading(true);

    try {
      const result = await apiLogin({ email: formData.email, password: formData.password });
      if (result.success && result.user?.role === 'admin' && result.token) {
        login(result.user, result.token);
        navigate('/admin/dashboard');
      } else if (result.success && result.user?.role !== 'admin') {
        setError('This account is not an administrator.');
      } else {
        setError(result.message || 'Invalid admin credentials. Access denied.');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'An error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-container admin-auth">
        <div className="auth-header">
          <FaLeaf className="auth-logo" />
          <FaShieldAlt className="role-icon admin-icon" />
          <h1>Administrator Login</h1>
          <p>Secure access to system administration</p>
          <div className="security-badge">
            <FaShieldAlt /> Protected Access
          </div>
        </div>
        
        {error && <div className="error-message">{error}</div>}
        
        <form onSubmit={handleSubmit} className="auth-form">
          <div className="form-group">
            <label>Admin Email</label>
            <div className="input-wrapper">
              <input
                type="email"
                value={formData.email}
                onChange={handleEmailChange}
                onBlur={() => {
                  if (formData.email) {
                    const status = checkEmailFormat(formData.email);
                    setEmailStatus(status);
                  }
                }}
                className={`form-input ${emailStatus.status === 'valid' ? 'valid' : emailStatus.status === 'invalid' ? 'invalid' : ''}`}
                placeholder="vikasyadav241204@gmail.com"
                required
                disabled={loading}
              />
              {emailStatus.status === 'valid' && (
                <FaCheckCircle className="input-icon valid-icon" />
              )}
              {emailStatus.status === 'invalid' && (
                <FaExclamationCircle className="input-icon invalid-icon" />
              )}
            </div>
            {emailStatus.message && (
              <span className={`email-status ${emailStatus.status}`}>
                {emailStatus.message}
              </span>
            )}
          </div>

          <div className="form-group">
            <label>Admin Password</label>
            <input
              type="password"
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              className="form-input"
              placeholder="Enter admin password"
              required
              disabled={loading}
            />
          </div>

          <button 
            type="submit" 
            className="auth-button admin-button"
            disabled={loading || !formData.email || !formData.password || emailStatus.status === 'invalid'}
          >
            {loading ? 'Verifying...' : 'Sign In as Administrator'}
          </button>
        </form>

       


        <div className="auth-footer">
          <Link to="/forgot-password" state={{ userType: 'admin' }} className="forgot-password-link">
            Forgot Password?
          </Link>
         
          <p className="security-note">
            <FaShieldAlt /> Unauthorized access is prohibited
          </p>
        </div>
      </div>
    </div>
  );
};

export default AdminLogin;

