import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { apiLogin } from '../../api/client';
import { validateEmail, checkEmailFormat } from '../../utils/validation';
import { FaLeaf, FaUserGraduate, FaGoogle, FaFacebook, FaCheckCircle, FaExclamationCircle } from 'react-icons/fa';
import './Auth.css';

const StudentLogin = () => {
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
      if (result.success && result.user?.role === 'student' && result.token) {
        login(result.user, result.token);
        navigate('/student/dashboard');
      } else if (result.success && result.user?.role !== 'student') {
        setError('This account is not a student. Use the correct login page.');
      } else {
        setError(result.message || 'Invalid credentials. Please try again.');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'An error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = () => {
    // In production, this would integrate with Google OAuth
    alert('Google login integration coming soon!');
  };

  const handleFacebookLogin = () => {
    // In production, this would integrate with Facebook OAuth
    alert('Facebook login integration coming soon!');
  };

  return (
    <div className="auth-page">
      <div className="auth-container student-auth">
        <div className="auth-header">
          <FaLeaf className="auth-logo" />
          <FaUserGraduate className="role-icon" />
          <h1>Student Login</h1>
          <p>Sign in to continue your eco-learning journey</p>
        </div>
        
        {error && <div className="error-message">{error}</div>}
        
        <form onSubmit={handleSubmit} className="auth-form">
          <div className="form-group">
            <label>Email Address</label>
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
                placeholder="Enter your student email"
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
            <label>Password</label>
            <input
              type="password"
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              className="form-input"
              placeholder="Enter your password"
              required
              disabled={loading}
              minLength={6}
            />
          </div>

          <button 
            type="submit" 
            className="auth-button"
            disabled={loading || !formData.email || !formData.password || emailStatus.status === 'invalid'}
          >
            {loading ? 'Signing In...' : 'Sign In as Student'}
          </button>
        </form>

        

        

        <div className="auth-footer">
          <Link to="/forgot-password" state={{ userType: 'student' }} className="forgot-password-link">
            Forgot Password?
          </Link>
          <p>
            Don't have an account? <Link to="/register">Register as Student</Link>
          </p>
         
          
        </div>
      </div>
    </div>
  );
};

export default StudentLogin;

