import React, { createContext, useContext, useState, useEffect } from 'react';
import { storageService } from '../services/storage';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    storageService.init();
    const currentUser = storageService.getCurrentUser();
    if (currentUser) {
      setUser(currentUser);
    } else {
      // Auto login as default demo user for frictionless instant testing
      const defaultUser = {
        id: 'demo-user',
        name: 'Gupta Ji',
        email: 'kirana@khata.com',
        businessName: 'Gupta Kirana & General Store',
        currency: 'INR',
        createdAt: new Date().toISOString()
      };
      storageService.signup({
        name: defaultUser.name,
        email: defaultUser.email,
        password: 'password123',
        businessName: defaultUser.businessName
      }).catch(() => {
        // already exists
      });
      setUser(defaultUser);
    }
    setLoading(false);
  }, []);

  const login = async (email, password) => {
    try {
      const loggedUser = storageService.login(email, password);
      setUser(loggedUser);
      return { success: true, data: { user: loggedUser } };
    } catch (err) {
      throw { response: { data: { message: err.message } } };
    }
  };

  const signup = async (formData) => {
    try {
      const newUser = storageService.signup(formData);
      setUser(newUser);
      return { success: true, data: { user: newUser } };
    } catch (err) {
      throw { response: { data: { message: err.message } } };
    }
  };

  const logout = () => {
    storageService.logout();
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        loading,
        login,
        signup,
        logout,
        setUser
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
