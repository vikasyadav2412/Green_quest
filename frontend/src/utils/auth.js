// Authentication utilities and protected credentials
import { verifyCredentials, userExists } from './userStorage';

// Protected Admin Credentials (in production, these should be in environment variables)
export const ADMIN_CREDENTIALS = {
  email: 'vikasyadav241204@gmail.com',
  password: 'Anu@11421', // Fixed admin password
};

// Protected Teacher Credentials (can be expanded)
export const TEACHER_CREDENTIALS = [
  {
    email: 'teacher@greenquest.edu',
    password: 'Teacher@2024',
    name: 'Dr. Priya Sharma',
  },
];

// Student authentication - checks against registered users
export const authenticateStudent = (email, password) => {
  // Check if user exists
  if (!userExists(email, 'student')) {
    return { 
      success: false, 
      message: 'No account found. Please register first.' 
    };
  }
  
  // Verify credentials
  return verifyCredentials(email, password, 'student');
};

// Teacher authentication - checks against registered teachers
export const authenticateTeacher = (email, password) => {
  // Check if teacher exists
  if (!userExists(email, 'teacher')) {
    return { 
      success: false, 
      message: 'No teacher account found. Please contact administrator to register.' 
    };
  }
  
  // Verify credentials
  return verifyCredentials(email, password, 'teacher');
};

// Admin authentication (protected)
export const authenticateAdmin = (email, password) => {
  if (
    email === ADMIN_CREDENTIALS.email &&
    password === ADMIN_CREDENTIALS.password
  ) {
    return {
      success: true,
      user: {
        id: 'admin-001',
        name: 'System Administrator',
        email: ADMIN_CREDENTIALS.email,
        role: 'admin',
      },
    };
  }
  
  return { success: false, message: 'Invalid admin credentials' };
};

// Role validation
export const validateRole = (userRole, allowedRoles) => {
  return allowedRoles.includes(userRole);
};

