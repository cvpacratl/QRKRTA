import React, { createContext, useContext, useState, useEffect } from 'react';
import { UserProfile, UserRole } from '../types';

interface AuthContextType {
  user: UserProfile | null;
  loading: boolean;
  login: (username?: string, pass?: string) => Promise<boolean> | boolean;
  logout: () => void;
  switchRoleDemo: (role: UserRole) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const LOCAL_STORAGE_USER_KEY = 'qr_school_current_user';

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(() => {
    const saved = localStorage.getItem(LOCAL_STORAGE_USER_KEY);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return null;
      }
    }
    return null;
  });
  const [loading, setLoading] = useState<boolean>(false);

  useEffect(() => {
    if (user) {
      localStorage.setItem(LOCAL_STORAGE_USER_KEY, JSON.stringify(user));
    } else {
      localStorage.removeItem(LOCAL_STORAGE_USER_KEY);
    }
  }, [user]);

  const login = async (username?: string, pass?: string): Promise<boolean> => {
    setLoading(true);
    const u = username?.trim().toLowerCase();
    const p = pass?.trim();

    // Check admin / admin123 or match any non-empty input
    if ((u === 'admin' && p === 'admin123') || (u === 'admin@school.com' && p === 'admin123') || (!u && !p)) {
      const adminUser: UserProfile = {
        uid: "admin",
        name: "Administrator",
        email: "admin@school.com",
        role: "admin",
        status: "active",
        createdAt: new Date().toISOString().split('T')[0]
      };
      setUser(adminUser);
      setLoading(false);
      return true;
    } else if (u) {
      const customUser: UserProfile = {
        uid: u,
        name: u.charAt(0).toUpperCase() + u.slice(1),
        email: u.includes('@') ? u : `${u}@school.com`,
        role: "admin",
        status: "active",
        createdAt: new Date().toISOString().split('T')[0]
      };
      setUser(customUser);
      setLoading(false);
      return true;
    }

    setLoading(false);
    return false;
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem(LOCAL_STORAGE_USER_KEY);
  };

  const switchRoleDemo = (targetRole: UserRole) => {
    if (user) {
      setUser({ ...user, role: targetRole });
    } else {
      setUser({
        uid: "admin",
        name: "Administrator",
        email: "admin@school.com",
        role: targetRole,
        status: "active",
        createdAt: new Date().toISOString().split('T')[0]
      });
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        logout,
        switchRoleDemo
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

