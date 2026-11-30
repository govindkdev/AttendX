import React, { createContext, useContext, useState, useEffect } from 'react';
import type { SuperAdminUser } from '@/types';
import { api, setToken, clearToken, getToken } from '@/services/api';

interface AuthContextType {
  user: SuperAdminUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (identifier: string, password: string) => Promise<SuperAdminUser>;
  logout: () => void;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<SuperAdminUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const refreshUser = async () => {
    try {
      const token = getToken();
      if (!token) {
        setUser(null);
        return;
      }
      const userData = await api.getMe();
      if (userData.role !== 'SUPER_ADMIN') {
        clearToken();
        setUser(null);
        return;
      }
      setUser(userData);
    } catch {
      clearToken();
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    refreshUser();
  }, []);

  const login = async (identifier: string, password: string): Promise<SuperAdminUser> => {
    setIsLoading(true);
    try {
      const res = await api.login({ identifier, password });
      setToken(res.access_token);
      const userData = await api.getMe();
      if (userData.role !== 'SUPER_ADMIN') {
        clearToken();
        throw new Error('Access forbidden. You do not possess Super Administrator permissions.');
      }
      setUser(userData);
      return userData;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    api.logout();
    setUser(null);
    window.location.href = '/login';
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        isLoading,
        login,
        logout,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
