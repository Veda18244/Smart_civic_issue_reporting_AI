import React, { createContext, useContext, useState, useEffect } from 'react';
import { clientAuth } from '../services/firebase';
import type { AuthUser } from '../services/firebase';
import { api } from '../services/api';

interface AuthContextType {
  user: AuthUser | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string, fullName: string) => Promise<void>;
  loginWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  // Restore session from localStorage on boot
  useEffect(() => {
    const restoreSession = async () => {
      try {
        const savedUser = localStorage.getItem('civic_ai_session');
        if (savedUser) {
          const parsed = JSON.parse(savedUser) as AuthUser;
          
          // Re-fetch profile to keep points/badge/role updated
          try {
            const profile = await api.getProfile(parsed.token);
            const merged = {
              ...parsed,
              displayName: profile.fullName,
              avatarUrl: profile.avatarUrl || parsed.photoURL,
              role: profile.role,
              points: profile.points,
              badge: profile.badge,
            };
            setUser(merged);
            localStorage.setItem('civic_ai_session', JSON.stringify(merged));
          } catch (e) {
            // Token expired or server down, fallback to cache
            setUser(parsed);
          }
        }
      } catch (err) {
        console.error('Session restoration failed:', err);
      } finally {
        setLoading(false);
      }
    };
    restoreSession();
  }, []);

  const login = async (email: string, password: string) => {
    setLoading(true);
    try {
      const authUser = await clientAuth.login(email, password);
      
      let fullUser;
      try {
        // Try fetching full DB profile from backend
        const profile = await api.getProfile(authUser.token);
        fullUser = {
          ...authUser,
          displayName: profile.fullName,
          photoURL: profile.avatarUrl || authUser.photoURL,
          role: profile.role,
          points: profile.points,
          badge: profile.badge,
        };
      } catch (e) {
        console.warn("Backend server offline. Proceeding with client auth fallback.", e);
        // Fallback info
        fullUser = {
          ...authUser,
          points: 15,
          badge: authUser.role === 'ADMIN' ? 'Community Guardian' : 'Active Citizen'
        };
      }

      setUser(fullUser);
      localStorage.setItem('civic_ai_session', JSON.stringify(fullUser));
    } catch (error) {
      setLoading(false);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const signUp = async (email: string, password: string, fullName: string) => {
    setLoading(true);
    try {
      const authUser = await clientAuth.signUp(email, password, fullName);
      
      let fullUser;
      try {
        const profile = await api.getProfile(authUser.token);
        fullUser = {
          ...authUser,
          displayName: profile.fullName,
          photoURL: profile.avatarUrl || authUser.photoURL,
          role: profile.role,
          points: profile.points,
          badge: profile.badge,
        };
      } catch (e) {
        console.warn("Backend server offline. Proceeding with client auth fallback.", e);
        fullUser = {
          ...authUser,
          points: 0,
          badge: 'Active Citizen'
        };
      }

      setUser(fullUser);
      localStorage.setItem('civic_ai_session', JSON.stringify(fullUser));
    } catch (error) {
      setLoading(false);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const loginWithGoogle = async () => {
    setLoading(true);
    try {
      const authUser = await clientAuth.loginWithGoogle();
      
      let fullUser;
      try {
        const profile = await api.getProfile(authUser.token);
        fullUser = {
          ...authUser,
          displayName: profile.fullName,
          photoURL: profile.avatarUrl || authUser.photoURL,
          role: profile.role,
          points: profile.points,
          badge: profile.badge,
        };
      } catch (e) {
        console.warn("Backend server offline. Proceeding with client auth fallback.", e);
        fullUser = {
          ...authUser,
          points: 10,
          badge: 'Active Citizen'
        };
      }

      setUser(fullUser);
      localStorage.setItem('civic_ai_session', JSON.stringify(fullUser));
    } catch (error) {
      setLoading(false);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    setLoading(true);
    try {
      await clientAuth.logout();
      setUser(null);
      localStorage.removeItem('civic_ai_session');
    } finally {
      setLoading(false);
    }
  };

  // Sync points and badge
  const refreshProfile = async () => {
    if (!user) return;
    try {
      const profile = await api.getProfile(user.token);
      const updatedUser = {
        ...user,
        displayName: profile.fullName,
        photoURL: profile.avatarUrl || user.photoURL,
        role: profile.role,
        points: profile.points,
        badge: profile.badge,
      };
      setUser(updatedUser);
      localStorage.setItem('civic_ai_session', JSON.stringify(updatedUser));
    } catch (err) {
      console.error('Failed to sync profile points:', err);
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, signUp, loginWithGoogle, logout, refreshProfile }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used inside an AuthProvider');
  }
  return context;
};
