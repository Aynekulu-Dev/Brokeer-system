'use client';

import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { useRouter } from '@/i18n/routing';
import { SessionUser, loadSession, saveSession, clearSession } from './api';

type AuthContextType = {
  user: SessionUser | null;
  loading: boolean;
  login: (token: string, user: SessionUser) => void;
  logout: () => void;
};

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<SessionUser | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    setUser(loadSession());
    setLoading(false);
  }, []);

  const login = (token: string, sessionUser: SessionUser) => {
    saveSession(token, sessionUser);
    setUser(sessionUser);
  };

  const logout = () => {
    clearSession();
    setUser(null);
    router.push('/login');
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
