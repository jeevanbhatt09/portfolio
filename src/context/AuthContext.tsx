import React, { createContext, useContext, useEffect, useState } from 'react';
import type { User } from 'firebase/auth';
import {
  subscribeToAuth,
  checkIsAdmin,
  signInWithGoogle as firebaseSignInWithGoogle,
  signInWithEmail as firebaseSignInWithEmail,
  logOut as firebaseLogOut,
} from '../firebase/auth';

interface AuthContextValue {
  user: User | null;
  isAdmin: boolean;
  authReady: boolean;
  signInWithGoogle: () => Promise<{ user: User; isAdmin: boolean }>;
  signInWithEmail: (email: string, password: string) => Promise<{ user: User; isAdmin: boolean }>;
  logOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [authReady, setAuthReady] = useState(false);

  useEffect(() => {
    const unsubscribe = subscribeToAuth(async (nextUser) => {
      setUser(nextUser);
      if (nextUser) {
        const adminStatus = await checkIsAdmin(nextUser);
        setIsAdmin(adminStatus);
      } else {
        setIsAdmin(false);
      }
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  const signInWithGoogle = async () => {
    const nextUser = await firebaseSignInWithGoogle();
    const adminStatus = await checkIsAdmin(nextUser);
    setUser(nextUser);
    setIsAdmin(adminStatus);
    return { user: nextUser, isAdmin: adminStatus };
  };

  const signInWithEmail = async (email: string, password: string) => {
    const nextUser = await firebaseSignInWithEmail(email, password);
    const adminStatus = await checkIsAdmin(nextUser);
    setUser(nextUser);
    setIsAdmin(adminStatus);
    return { user: nextUser, isAdmin: adminStatus };
  };

  const logOut = async () => {
    await firebaseLogOut();
    setUser(null);
    setIsAdmin(false);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAdmin,
        authReady,
        signInWithGoogle,
        signInWithEmail,
        logOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
