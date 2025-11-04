// src/Components/Context/AuthContext.js
import React, { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userRole, setUserRole] = useState(''); // 'parent' or 'caregiver'
  const [userName, setUserName] = useState(''); // Store user's name
  const [activePage, setActivePage] = useState('home');

  // Restore auth state from localStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem('jabali_auth');
      if (stored) {
        const parsed = JSON.parse(stored);
        if (parsed && typeof parsed === 'object') {
          setIsLoggedIn(!!parsed.isLoggedIn);
          setUserRole(parsed.userRole || '');
          setUserName(parsed.userName || '');
        }
      }
    } catch (e) {
      console.error('Failed to restore auth from storage', e);
    }
  }, []);

  const login = (role, name = '') => {
    console.log('LOGIN CALLED - setting isLoggedIn to true');
    setIsLoggedIn(true);
    setUserRole(role);
    setUserName(name || getDefaultName(role));
    try {
      localStorage.setItem('jabali_auth', JSON.stringify({
        isLoggedIn: true,
        userRole: role,
        userName: name || getDefaultName(role)
      }));
    } catch (e) {
      console.error('Failed to persist auth to storage', e);
    }
  };

  const logout = () => {
    console.log('LOGOUT CALLED - setting isLoggedIn to false');
    setIsLoggedIn(false);
    setUserRole('');
    setUserName('');
    setActivePage('home');
    try {
      localStorage.removeItem('jabali_auth');
    } catch (e) {
      console.error('Failed to clear auth from storage', e);
    }
  };

  // Helper function to generate default name based on role
  const getDefaultName = (role) => {
    return role === 'parent' ? 'Parent User' : 'Caregiver';
  };

  return (
    <AuthContext.Provider value={{
      isLoggedIn,
      userRole,
      userName,
      activePage,
      setActivePage,
      login,
      logout
    }}>
      {children}
    </AuthContext.Provider>
  );
};