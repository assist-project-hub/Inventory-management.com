import { useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { localStorageDB, DB_KEYS } from '../services/localStorageDB';
import { useApp } from '../context/AppContext';

export const useAuth = () => {
  const { currentUser, setCurrentUser } = useApp();
  const navigate = useNavigate();

  const login = useCallback(
    (email, password) => {
      const users = localStorageDB.getAll(DB_KEYS.USERS);
      const user = users.find((u) => u.email === email && u.password === password);
      if (user) {
        localStorageDB.saveCurrentUser(user);
        setCurrentUser(user);
        navigate('/admin/dashboard');
        return { success: true };
      }
      return { success: false, error: 'Invalid credentials' };
    },
    [navigate, setCurrentUser]
  );

  const logout = useCallback(() => {
    localStorageDB.clearCurrentUser();
    setCurrentUser(null);
    navigate('/login');
  }, [navigate, setCurrentUser]);

  return { currentUser, login, logout, isAuthenticated: !!currentUser };
};
