import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { validateEmail, checkEmailFormat } from '../../utils/validation';
import { generateResetCode, userExists } from '../../utils/userStorage';
import { FaLeaf, FaEnvelope, FaCheckCircle, FaExclamationCircle, FaArrowLeft } from 'react-icons/fa';
import './Auth.css';

const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [emailStatus, setEmailStatus] = useState({ status: 'empty', message: '' });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);
  const [resetCode, setResetCode] = useState('');
  const location = useLocation();
  const navigate = useNavigate();
  
  // Determine user type from previous route or default to student
  const userType = location.state?.userType || 'student';

  const handleEmailChange = (e) => {
    const emailValue = e.target.value;
    setEmail(emailValue);
    const status = checkEmailFormat(emailValue);
    setEmailStatus(status);
    if (error) setError('');
    if (success) setSuccess(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess(false);

    // Validate email
    const emailValidation = validateEmail(email);
    if (!emailValidation.valid) {
      setError(emailValidation.message);
      return;
    }

    // Check if user exists
    if (!userExists(email, userType)) {
      setError(`No ${userType} account found with this email address. Please register first.`);
      return;
    }

    setLoading(true);

    try {
      // Generate and send reset code
      const result = await generateResetCode(email, userType);
      
      if (result.success) {
        setSuccess(true);
        setResetCode(result.code || ''); // Store code for display
        // Store email, userType, and code for next step
        localStorage.setItem('resetEmail', email);
        localStorage.setItem('resetUserType', userType);
        if (result.code) {
          localStorage.setItem('resetCode', result.code);
        }
      } else {
        setError(result.message);
      }
    } catch (error) {
      setError('An error occurred while sending the reset code. Please try again.');
      console.error('Error generating reset code:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-container">
        <button 
          onClick={() => navigate(`/login/${userType}`)} 
          className="back-to-login-btn"
        >
          <FaArrowLeft /> Back to Login
        </button>

        <div className="auth-header">
          <FaLeaf className="auth-logo" />
          <FaEnvelope className="role-icon" />
          <h1>Forgot Password?</h1>
          <p>No worries! Enter your email and we'll send you reset instructions.</p>
        </div>
        
        {error && <div className="error-message">{error}</div>}
        
        {success ? (
          <div className="success-message">
            <FaCheckCircle className="success-icon" />
            <h3>Code Sent!</h3>
            <p>We've sent a 6-digit verification code to <strong>{email}</strong></p>
            <p className="success-note">Please check your email and enter the code to reset your password.</p>
            
            {resetCode && (
              <div className="reset-code-display">
                <h4>Your Reset Code (for testing):</h4>
                <div className="reset-code-value">{resetCode}</div>
                <p className="reset-code-note">
                  ⚠️ In production, this code would only be sent via email.
                </p>
              </div>
            )}
            
            <Link to="/verify-code" className="back-login-link">
              Enter Verification Code
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="auth-form">
            <div className="form-group">
              <label>Email Address</label>
              <div className="input-wrapper">
                <input
                  type="email"
                  value={email}
                  onChange={handleEmailChange}
                  onBlur={() => {
                    if (email) {
                      const status = checkEmailFormat(email);
                      setEmailStatus(status);
                    }
                  }}
                  className={`form-input ${emailStatus.status === 'valid' ? 'valid' : emailStatus.status === 'invalid' ? 'invalid' : ''}`}
                  placeholder={`Enter your ${userType} email`}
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

            <button 
              type="submit" 
              className="auth-button"
              disabled={loading || !email || emailStatus.status === 'invalid'}
            >
              {loading ? 'Sending...' : 'Send Reset Link'}
            </button>
          </form>
        )}

        <div className="auth-footer">
          <p>
            Remember your password? <Link to={`/login/${userType}`}>Sign in here</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;

