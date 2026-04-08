import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { validateEmail, validatePassword, checkEmailFormat } from '../../utils/validation';
import { apiRegister } from '../../api/client';
import { FaLeaf, FaUserGraduate, FaCheckCircle, FaExclamationCircle, FaChevronDown } from 'react-icons/fa';
import './Auth.css';

const StudentRegister = () => {
  const collegeOptions = ['ABC College', 'XYZ School', 'Other'];
  const gradeOptions = ['Class 8', 'Class 9', 'Class 10', 'Other'];

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: 'student',
    collegeSelection: '',
    collegeOther: '',
    gradeSelection: '',
    gradeOther: '',
  });

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [emailStatus, setEmailStatus] = useState({ status: 'empty', message: '' });
  const { login } = useAuth();
  const navigate = useNavigate();

  const resolvedCollege =
    formData.collegeSelection === 'Other' ? formData.collegeOther.trim() : formData.collegeSelection;
  const resolvedGrade =
    formData.gradeSelection === 'Other' ? formData.gradeOther.trim() : formData.gradeSelection;

  const handleEmailChange = (e) => {
    const email = e.target.value;
    setFormData((p) => ({ ...p, email }));
    const status = checkEmailFormat(email);
    setEmailStatus(status);
    if (error) setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const emailValidation = validateEmail(formData.email);
    if (!emailValidation.valid) {
      setError(emailValidation.message);
      return;
    }

    const passwordValidation = validatePassword(formData.password);
    if (!passwordValidation.valid) {
      setError(passwordValidation.message);
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    if (!resolvedCollege) {
      setError('Please select or enter your College/School.');
      return;
    }

    if (!resolvedGrade) {
      setError('Please select or enter your Grade/Class.');
      return;
    }

    setLoading(true);
    try {
      const result = await apiRegister({
        name: formData.name,
        email: formData.email,
        password: formData.password,
        role: 'student',
        college_name: resolvedCollege,
        grade: resolvedGrade,
        // Legacy fields supported by backend
        school: resolvedCollege,
        class_name: resolvedGrade,
      });

      if (result.success && result.token) {
        login(result.user, result.token);
        navigate('/student/dashboard');
      } else {
        setError(result.message || 'Registration failed');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-container student-auth">
        <div className="auth-header">
          <FaLeaf className="auth-logo" />
          <FaUserGraduate className="role-icon" />
          <h1>Student Registration</h1>
          <p>Create your account to start learning</p>
        </div>

        {error && <div className="error-message">{error}</div>}

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="form-group">
            <label>I am a</label>
            <div className="role-selector">
              <button type="button" className="role-option active" disabled style={{ cursor: 'not-allowed', opacity: 0.7 }}>
                <FaUserGraduate />
                <span>Student</span>
              </button>
            </div>
          </div>

          <div className="form-group">
            <label>Full Name</label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData((p) => ({ ...p, name: e.target.value }))}
              className="form-input"
              placeholder="Enter your full name"
              required
              disabled={loading}
            />
          </div>

          <div className="form-group">
            <label>Email Address</label>
            <div className="input-wrapper">
              <input
                type="email"
                value={formData.email}
                onChange={handleEmailChange}
                onBlur={() => {
                  if (formData.email) setEmailStatus(checkEmailFormat(formData.email));
                }}
                className={`form-input ${
                  emailStatus.status === 'valid' ? 'valid' : emailStatus.status === 'invalid' ? 'invalid' : ''
                }`}
                placeholder="Enter your student email"
                required
                disabled={loading}
              />
              {emailStatus.status === 'valid' && <FaCheckCircle className="input-icon valid-icon" />}
              {emailStatus.status === 'invalid' && <FaExclamationCircle className="input-icon invalid-icon" />}
            </div>
            {emailStatus.message && <span className={`email-status ${emailStatus.status}`}>{emailStatus.message}</span>}
          </div>

          <div className="form-group">
            <label>Password</label>
            <input
              type="password"
              value={formData.password}
              onChange={(e) => setFormData((p) => ({ ...p, password: e.target.value }))}
              className="form-input"
              placeholder="Create a password (min 6 characters)"
              required
              disabled={loading}
              minLength={6}
            />
          </div>

          <div className="form-group">
            <label>Confirm Password</label>
            <input
              type="password"
              value={formData.confirmPassword}
              onChange={(e) => setFormData((p) => ({ ...p, confirmPassword: e.target.value }))}
              className="form-input"
              placeholder="Confirm your password"
              required
              disabled={loading}
              minLength={6}
            />
          </div>

          <div className="form-group">
            <label>College/School</label>
            <div className="input-wrapper">
              <select
                className="form-input"
                value={formData.collegeSelection}
                onChange={(e) => setFormData((p) => ({ ...p, collegeSelection: e.target.value }))}
                disabled={loading}
              >
                <option value="" disabled>
                  Select college/school...
                </option>
                {collegeOptions.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
              <FaChevronDown className="dropdown-icon" />
            </div>

            {formData.collegeSelection === 'Other' && (
              <input
                type="text"
                value={formData.collegeOther}
                onChange={(e) => setFormData((p) => ({ ...p, collegeOther: e.target.value }))}
                className="form-input"
                placeholder="Enter your college/school"
                disabled={loading}
                required
              />
            )}
          </div>

          <div className="form-group">
            <label>Grade/Class</label>
            <div className="input-wrapper">
              <select
                className="form-input"
                value={formData.gradeSelection}
                onChange={(e) => setFormData((p) => ({ ...p, gradeSelection: e.target.value }))}
                disabled={loading}
              >
                <option value="" disabled>
                  Select grade/class...
                </option>
                {gradeOptions.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
              <FaChevronDown className="dropdown-icon" />
            </div>

            {formData.gradeSelection === 'Other' && (
              <input
                type="text"
                value={formData.gradeOther}
                onChange={(e) => setFormData((p) => ({ ...p, gradeOther: e.target.value }))}
                className="form-input"
                placeholder="Enter your grade/class"
                disabled={loading}
                required
              />
            )}
          </div>

          <button
            type="submit"
            className="auth-button"
            disabled={
              loading ||
              !formData.name ||
              !formData.email ||
              !formData.password ||
              !formData.confirmPassword ||
              emailStatus.status === 'invalid' ||
              !resolvedCollege ||
              !resolvedGrade
            }
          >
            {loading ? 'Creating Account...' : 'Create Student Account'}
          </button>
        </form>

        <div className="auth-footer">
          <p>
            Already have an account? <Link to="/login/student">Sign in here</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default StudentRegister;

