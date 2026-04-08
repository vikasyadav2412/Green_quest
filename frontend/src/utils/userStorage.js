// User Storage Utility - Manages registered users in localStorage

const STORAGE_KEY = 'greenquest_users';
const CODES_KEY = 'greenquest_reset_codes';

// Initialize users storage
const initStorage = () => {
  if (!localStorage.getItem(STORAGE_KEY)) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify([]));
  }
  if (!localStorage.getItem(CODES_KEY)) {
    localStorage.setItem(CODES_KEY, JSON.stringify([]));
  }
};

// Get all registered users
export const getRegisteredUsers = () => {
  initStorage();
  const users = localStorage.getItem(STORAGE_KEY);
  return users ? JSON.parse(users) : [];
};

// Check if user exists
export const userExists = (email, userType = 'student') => {
  const users = getRegisteredUsers();
  return users.some(user => user.email === email && user.role === userType);
};

// Register a new user
export const registerUser = (userData) => {
  const users = getRegisteredUsers();
  
  // Check if user already exists
  if (userExists(userData.email, userData.role)) {
    return { success: false, message: 'User with this email already exists' };
  }
  
  const newUser = {
    id: Date.now().toString(),
    name: userData.name,
    email: userData.email,
    password: userData.password, // In production, this should be hashed
    role: userData.role || 'student',
    school: userData.school || '',
    class: userData.class || '',
    registeredAt: new Date().toISOString(),
  };
  
  users.push(newUser);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(users));
  
  return { success: true, user: newUser };
};

// Verify user credentials
export const verifyCredentials = (email, password, userType) => {
  const users = getRegisteredUsers();
  const user = users.find(
    u => u.email === email && u.role === userType && u.password === password
  );
  
  if (user) {
    // Return user without password
    const { password: _, ...userWithoutPassword } = user;
    return { success: true, user: userWithoutPassword };
  }
  
  return { success: false, message: 'Invalid email or password' };
};

// Generate reset code
export const generateResetCode = async (email, userType) => {
  const users = getRegisteredUsers();
  
  // Check if user exists
  if (!userExists(email, userType)) {
    return { success: false, message: 'No account found with this email address' };
  }
  
  // Generate 6-digit code
  const code = Math.floor(100000 + Math.random() * 900000).toString();
  
  // Store code with expiration (10 minutes)
  const codes = JSON.parse(localStorage.getItem(CODES_KEY) || '[]');
  codes.push({
    email,
    userType,
    code,
    expiresAt: new Date(Date.now() + 10 * 60 * 1000).toISOString(), // 10 minutes
    createdAt: new Date().toISOString(),
  });
  
  // Clean old codes
  const validCodes = codes.filter(
    c => new Date(c.expiresAt) > new Date()
  );
  
  localStorage.setItem(CODES_KEY, JSON.stringify(validCodes));
  
  // Send email with reset code
  try {
    const { sendResetCodeEmail } = await import('./emailService');
    const emailResult = await sendResetCodeEmail(email, code, userType);
    
    if (!emailResult.success) {
      // Even if email fails, return the code for UI display in development
      console.warn('Email sending failed, but code generated:', code);
    }
  } catch (error) {
    console.error('Error importing email service:', error);
  }
  
  return { success: true, code, message: 'Reset code sent to your email' };
};

// Verify reset code
export const verifyResetCode = (email, code, userType) => {
  const codes = JSON.parse(localStorage.getItem(CODES_KEY) || '[]');
  const codeEntry = codes.find(
    c => c.email === email && c.code === code && c.userType === userType
  );
  
  if (!codeEntry) {
    return { success: false, message: 'Invalid or expired code' };
  }
  
  // Check expiration
  if (new Date(codeEntry.expiresAt) < new Date()) {
    return { success: false, message: 'Code has expired. Please request a new one.' };
  }
  
  return { success: true, message: 'Code verified successfully' };
};

// Reset password
export const resetPassword = (email, newPassword, userType) => {
  const users = getRegisteredUsers();
  const userIndex = users.findIndex(
    u => u.email === email && u.role === userType
  );
  
  if (userIndex === -1) {
    return { success: false, message: 'User not found' };
  }
  
  // Update password
  users[userIndex].password = newPassword; // In production, hash this
  localStorage.setItem(STORAGE_KEY, JSON.stringify(users));
  
  // Remove used code
  const codes = JSON.parse(localStorage.getItem(CODES_KEY) || '[]');
  const updatedCodes = codes.filter(
    c => !(c.email === email && c.userType === userType)
  );
  localStorage.setItem(CODES_KEY, JSON.stringify(updatedCodes));
  
  return { success: true, message: 'Password reset successfully' };
};

// Get user by email
export const getUserByEmail = (email, userType) => {
  const users = getRegisteredUsers();
  return users.find(u => u.email === email && u.role === userType);
};

// Get all users (alias for getRegisteredUsers for consistency)
export const getAllUsers = () => {
  return getRegisteredUsers();
};

// Update user by ID
export const updateUser = (userId, updates) => {
  const users = getRegisteredUsers();
  const userIndex = users.findIndex(u => u.id === userId);
  
  if (userIndex === -1) {
    return { success: false, message: 'User not found' };
  }
  
  // Check if email is being changed and if it conflicts with another user
  if (updates.email && updates.email !== users[userIndex].email) {
    const emailExists = users.some(
      u => u.email === updates.email && u.id !== userId && u.role === users[userIndex].role
    );
    if (emailExists) {
      return { success: false, message: 'Email already exists for another user' };
    }
  }
  
  // Update user data
  users[userIndex] = {
    ...users[userIndex],
    ...updates,
    updatedAt: new Date().toISOString(),
  };
  
  localStorage.setItem(STORAGE_KEY, JSON.stringify(users));
  
  // Return user without password
  const { password: _, ...userWithoutPassword } = users[userIndex];
  return { success: true, user: userWithoutPassword };
};

// Delete user by ID
export const deleteUser = (userId) => {
  const users = getRegisteredUsers();
  const userIndex = users.findIndex(u => u.id === userId);
  
  if (userIndex === -1) {
    return { success: false, message: 'User not found' };
  }
  
  users.splice(userIndex, 1);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(users));
  
  return { success: true, message: 'User deleted successfully' };
};

