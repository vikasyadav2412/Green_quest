import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { setAuthToken, loadStoredToken, apiMe } from '../api/client';
import { disconnectSocket } from '../api/socket';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [userType, setUserType] = useState(null);
  const [token, setToken] = useState(() => loadStoredToken());
  const [loading, setLoading] = useState(true);

  // =========================
  // 🔐 APPLY SESSION (ONLY ADMIN + STUDENT)
  // =========================
  const applySession = useCallback((userData, jwt) => {
    if (!userData || !userData.role) {
      console.error('Invalid user data');
      return false;
    }

    // ✅ STRICT ROLE CHECK (NO TEACHER)
    if (userData.role !== 'admin' && userData.role !== 'student') {
      console.error('Blocked role:', userData.role);
      return false;
    }

    setUser(userData);
    setUserType(userData.role);

    if (jwt) {
      setToken(jwt);
      setAuthToken(jwt);
    }

    localStorage.setItem('user', JSON.stringify(userData));
    localStorage.setItem('userType', userData.role);
    localStorage.setItem('loginTime', new Date().toISOString());

    return true;
  }, []);

  // =========================
  // 🔑 LOGIN
  // =========================
  const login = (userData, jwt) => {
    return applySession(userData, jwt);
  };

  // =========================
  // 🚪 LOGOUT
  // =========================
  const logout = useCallback(() => {
    setUser(null);
    setUserType(null);
    setToken(null);

    setAuthToken(null);
    disconnectSocket();

    localStorage.removeItem('user');
    localStorage.removeItem('userType');
    localStorage.removeItem('loginTime');
  }, []);

  // =========================
  // 🔄 RESTORE SESSION
  // =========================
  useEffect(() => {
    const savedUser = localStorage.getItem('user');
    const t = loadStoredToken();

    if (!t || !savedUser) {
      setLoading(false);
      return;
    }

    apiMe()
      .then((res) => {
        if (
          res.success &&
          res.user &&
          (res.user.role === 'admin' || res.user.role === 'student')
        ) {
          setUser(res.user);
          setUserType(res.user.role);
        } else {
          logout();
        }
      })
      .catch(() => {
        logout();
      })
      .finally(() => setLoading(false));
  }, [logout]);

  return (
    <AuthContext.Provider value={{ user, userType, token, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
};