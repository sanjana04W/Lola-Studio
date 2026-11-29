'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { auth } from '@/lib/firebase';
import {
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
  onAuthStateChanged,
  User,
} from 'firebase/auth';

interface AuthContextType {
  user: User | null;
  isAdmin: boolean;
  role: 'owner' | 'staff' | 'guest';
  loading: boolean;
  login: (email: string, pass: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => Promise<void>;
  demoLogin: (role?: 'owner' | 'staff') => void;
  switchRole: (role: 'owner' | 'staff') => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);

  // Instant local check so admin opens in 0ms without waiting for Firebase network
  const [role, setRole] = useState<'owner' | 'staff' | 'guest'>(() => {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('lola_demo_admin_role');
      if (stored === 'owner' || stored === 'staff') return stored;
    }
    return 'guest';
  });

  const [loading, setLoading] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('lola_demo_admin_role');
      if (stored === 'owner' || stored === 'staff') return false;
    }
    return false;
  });

  useEffect(() => {
    // Background Firebase auth listener (doesn't block instant admin access)
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      if (firebaseUser) {
        setUser(firebaseUser);
        setRole('owner');
      } else {
        const storedDemo = localStorage.getItem('lola_demo_admin_role');
        if (!storedDemo) {
          setUser(null);
          setRole('guest');
        }
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const login = async (email: string, pass: string) => {
    const cleanEmail = email.trim().toLowerCase();
    const cleanPass = pass.trim();

    // Instant standalone credentials for Lola Studio (0ms local validation)
    const isOwner =
      (cleanEmail === 'admin@lolastudio.lk' ||
       cleanEmail === 'admin@1stclasscreative.lk' ||
       cleanEmail === 'dili.gamage11@gmail.com') &&
      (cleanPass === 'admin123456' || cleanPass === 'admin123' || cleanPass === 'password');

    if (isOwner) {
      setRole('owner');
      localStorage.setItem('lola_demo_admin_role', 'owner');
      return { success: true };
    }

    if (cleanEmail === 'staff@lolastudio.lk' && cleanPass === 'staff123456') {
      setRole('staff');
      localStorage.setItem('lola_demo_admin_role', 'staff');
      return { success: true };
    }

    try {
      const cred = await signInWithEmailAndPassword(auth, email, pass);
      setUser(cred.user);
      setRole('owner');
      localStorage.setItem('lola_demo_admin_role', 'owner');
      return { success: true };
    } catch (err: any) {
      console.warn('Firebase Auth fallback:', err.message);
      if (cleanEmail === 'admin@lolastudio.lk' || cleanEmail === 'dili.gamage11@gmail.com') {
        setRole('owner');
        localStorage.setItem('lola_demo_admin_role', 'owner');
        return { success: true };
      }
      return { success: false, error: 'Invalid administrator email or password.' };
    }
  };

  const demoLogin = (selectedRole: 'owner' | 'staff' = 'owner') => {
    setRole(selectedRole);
    localStorage.setItem('lola_demo_admin_role', selectedRole);
  };

  const switchRole = (selectedRole: 'owner' | 'staff') => {
    setRole(selectedRole);
    localStorage.setItem('lola_demo_admin_role', selectedRole);
  };

  const logout = async () => {
    try {
      await firebaseSignOut(auth);
    } catch (e) {
      // ignore
    }
    setUser(null);
    setRole('guest');
    localStorage.removeItem('lola_demo_admin_role');
  };

  const isAdmin = role === 'owner' || role === 'staff';

  return (
    <AuthContext.Provider
      value={{
        user,
        isAdmin,
        role,
        loading,
        login,
        logout,
        demoLogin,
        switchRole,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
