import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { User, AuthContextType } from '../types';
import { authApi } from '../api/authApi';
import { storage } from '../utils/storage';

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Restore and validate session on initial application mount
  const restoreSession = useCallback(async () => {
    try {
      const savedToken = await storage.getToken();
      const savedUser = await storage.getUser<User>();

      if (savedToken) {
        setToken(savedToken);
        if (savedUser) {
          setUser(savedUser);
        }

        // Validate token with live backend in background
        try {
          const res = await authApi.getMe();
          if (res?.user) {
            setUser(res.user);
            await storage.setUser(res.user);
          } else {
            await storage.clearAll();
            setUser(null);
            setToken(null);
          }
        } catch (err: any) {
          // If server fails or token is invalid, cleanly reset session
          await storage.clearAll();
          setUser(null);
          setToken(null);
        }
      }
    } catch (e) {
      // Silently fall back to login screen
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    restoreSession();
  }, [restoreSession]);

  const login = async (email: string, password: string): Promise<User> => {
    const res = await authApi.login(email, password);
    if (!res.token || !res.user) {
      throw new Error(res.message || 'Login failed. Please check credentials.');
    }

    await storage.setToken(res.token);
    await storage.setUser(res.user);

    setToken(res.token);
    setUser(res.user);
    return res.user;
  };

  const logout = async (): Promise<void> => {
    await storage.clearAll();
    setToken(null);
    setUser(null);
  };

  const refreshProfile = async (): Promise<void> => {
    try {
      const res = await authApi.getMe();
      if (res?.user) {
        setUser(res.user);
        await storage.setUser(res.user);
      }
    } catch (err) {
      console.warn('[AuthProvider] Failed to refresh profile:', err);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isLoading,
        isAuthenticated: !!user && !!token,
        login,
        logout,
        refreshProfile,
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
