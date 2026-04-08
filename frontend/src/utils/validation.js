// Email validation utility
export const validateEmail = (email) => {
  if (!email) return { valid: false, message: 'Email is required' };
  
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  
  if (!emailRegex.test(email)) {
    return { valid: false, message: 'Please enter a valid email address' };
  }
  
  // Additional checks
  if (email.length > 254) {
    return { valid: false, message: 'Email address is too long' };
  }
  
  const parts = email.split('@');
  if (parts[0].length > 64) {
    return { valid: false, message: 'Email address is invalid' };
  }
  
  return { valid: true, message: '' };
};

// Password validation
export const validatePassword = (password) => {
  if (!password) return { valid: false, message: 'Password is required' };
  
  if (password.length < 6) {
    return { valid: false, message: 'Password must be at least 6 characters' };
  }
  
  if (password.length > 128) {
    return { valid: false, message: 'Password is too long' };
  }
  
  return { valid: true, message: '' };
};

// Real-time email validation with visual feedback
export const checkEmailFormat = (email) => {
  if (!email) return { status: 'empty', message: '' };
  
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  
  if (!emailRegex.test(email)) {
    return { status: 'invalid', message: 'Invalid email format' };
  }
  
  return { status: 'valid', message: 'Email looks good!' };
};

