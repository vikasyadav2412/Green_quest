import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { resetPassword } from '../../utils/userStorage';
import { validatePassword } from '../../utils/validation';
import { FaLeaf, FaLock, FaCheckCircle, FaArrowLeft } from 'react-icons/fa';
import './Auth.css';

const ResetPassword = () => {
  const [formData, setFormData] = useState({
    password: '',
    confirmPassword: '',
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState('');
  const [userType, setUserType] = useState('student');
  const navigate = useNavigate();

  useEffect(() => {
    // Get email, userType, and verified code from localStorage
    const savedEmail = localStorage.getItem('resetEmail');
    const savedUserType = localStorage.getItem('resetUserType');
    const verifiedCode = localStorage.getItem('verifiedCode');
    
    if (!savedEmail || !savedUserType || !verifiedCode) {
      // Redirect to forgot password if data is missing
      navigate('/forgot-password');
      return;
    }
    
    setEmail(savedEmail);
    setUserType(savedUserType);
  }, [navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess(false);

    // Validate password
    const passwordValidation = validatePassword(formData.password);
    if (!passwordValidation.valid) {
      setError(passwordValidation.message);
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    setLoading(true);

    const result = resetPassword(email, formData.password, userType);
    
    setLoading(false);

    if (result.success) {
      setSuccess(true);
      // Clear reset data
      localStorage.removeItem('resetEmail');
      localStorage.removeItem('resetUserType');
      localStorage.removeItem('verifiedCode');
      
      // Redirect to login after 2 seconds
      setTimeout(() => {
        navigate(`/login/${userType}`);
      }, 2000);
    } else {
      setError(result.message);
    }
  };

  if (!email) {
    return null; // Will redirect
  }

  return (
    <div className="auth-page">
      <div className="auth-container">
        <button 
          onClick={() => navigate('/forgot-password')} 
          className="back-to-login-btn"
        >
          <FaArrowLeft /> Back
        </button>

        <div className="auth-header">
          <FaLeaf className="auth-logo" />
          <FaLock className="role-icon" />
          <h1>Reset Password</h1>
          <p>Enter your new password</p>
        </div>
        
        {error && <div className="error-message">{error}</div>}
        
        {success ? (
          <div className="success-message">
            <FaCheckCircle className="success-icon" />
            <h3>Password Reset Successful!</h3>
            <p>Your password has been reset successfully.</p>
            <p className="success-note">Redirecting to login page...</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="auth-form">
            <div className="form-group">
              <label>New Password</label>
              <input
                type="password"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                className="form-input"
                placeholder="Enter new password (min 6 characters)"
                required
                disabled={loading}
                minLength={6}
              />
            </div>

            <div className="form-group">
              <label>Confirm New Password</label>
              <input
                type="password"
                value={formData.confirmPassword}
                onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                className="form-input"
                placeholder="Confirm new password"
                required
                disabled={loading}
                minLength={6}
              />
            </div>

            <button 
              type="submit" 
              className="auth-button"
              disabled={loading || !formData.password || !formData.confirmPassword}
            >
              {loading ? 'Resetting...' : 'Reset Password'}
            </button>
          </form>
        )}

        <div className="auth-footer">
          <Link to={`/login/${userType}`}>Back to Login</Link>
        </div>
      </div>
    </div>
  );
};

export default ResetPassword;

