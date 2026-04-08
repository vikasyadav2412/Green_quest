import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { verifyResetCode } from '../../utils/userStorage';
import { FaLeaf, FaShieldAlt, FaCheckCircle, FaExclamationCircle, FaArrowLeft } from 'react-icons/fa';
import './Auth.css';

const VerifyCode = () => {
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState('');
  const [userType, setUserType] = useState('student');
  const navigate = useNavigate();

  useEffect(() => {
    // Get email and userType from localStorage
    const savedEmail = localStorage.getItem('resetEmail');
    const savedUserType = localStorage.getItem('resetUserType');
    
    if (!savedEmail || !savedUserType) {
      // Redirect to forgot password if no email found
      navigate('/forgot-password');
      return;
    }
    
    setEmail(savedEmail);
    setUserType(savedUserType);
  }, [navigate]);

  const handleCodeChange = (e) => {
    const value = e.target.value.replace(/\D/g, '').slice(0, 6); // Only numbers, max 6 digits
    setCode(value);
    if (error) setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (code.length !== 6) {
      setError('Please enter the complete 6-digit code');
      return;
    }

    setLoading(true);

    const result = verifyResetCode(email, code, userType);
    
    setLoading(false);

    if (result.success) {
      // Store verified code and navigate to reset password
      localStorage.setItem('verifiedCode', code);
      navigate('/reset-password');
    } else {
      setError(result.message);
    }
  };

  const handleResendCode = () => {
    // This would trigger resend in production
    alert('Code resend functionality - would send new code to email');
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
          <FaShieldAlt className="role-icon" />
          <h1>Verify Code</h1>
          <p>Enter the 6-digit code sent to <strong>{email}</strong></p>
        </div>
        
        {error && <div className="error-message">{error}</div>}
        
        <form onSubmit={handleSubmit} className="auth-form">
          <div className="form-group">
            <label>Verification Code</label>
            <div className="code-input-wrapper">
              <input
                type="text"
                value={code}
                onChange={handleCodeChange}
                className="code-input"
                placeholder="000000"
                maxLength={6}
                required
                disabled={loading}
                autoFocus
              />
              {code.length === 6 && (
                <FaCheckCircle className="code-valid-icon" />
              )}
            </div>
            <p className="code-hint">Check your email for the 6-digit code</p>
          </div>

          <button 
            type="submit" 
            className="auth-button"
            disabled={loading || code.length !== 6}
          >
            {loading ? 'Verifying...' : 'Verify Code'}
          </button>
        </form>

        <div className="resend-code">
          <p>Didn't receive the code?</p>
          <button 
            type="button"
            onClick={handleResendCode}
            className="resend-btn"
            disabled={loading}
          >
            Resend Code
          </button>
        </div>

        <div className="auth-footer">
          <Link to="/forgot-password">Change email address</Link>
        </div>
      </div>
    </div>
  );
};

export default VerifyCode;

