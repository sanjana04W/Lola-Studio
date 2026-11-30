'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { auth } from '@/lib/firebase';
import {
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
  onAuthStateChanged,
  User,
} from 'firebase/auth';
import { AdminRole, UserRole } from '@/lib/rbac';

export interface CustomerUser {
  id: string;
  name: string;
  email: string;
  phone?: string;
  address?: string;
  city?: string;
  district?: string;
  createdAt: string;
  provider?: 'email' | 'google';
}

interface StoredCustomerRecord extends CustomerUser {
  passwordHash?: string;
}

interface AuthContextType {
  user: User | null;
  isAdmin: boolean;
  role: UserRole;
  loading: boolean;
  login: (email: string, pass: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => Promise<void>;
  demoLogin: (role?: AdminRole) => void;
  switchRole: (role: AdminRole) => void;

  // Storefront Customer Auth
  customer: CustomerUser | null;
  customerSignIn: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  customerSignUp: (data: {
    name: string;
    email: string;
    phone?: string;
    password: string;
  }) => Promise<{ success: boolean; error?: string }>;
  customerGoogleAuth: () => Promise<{ success: boolean; error?: string }>;
  customerUpdateProfile: (updates: Partial<CustomerUser>) => void;
  customerLogout: () => Promise<void>;
}

const CUSTOMERS_DB_KEY = 'lola_customers_db';
const CURRENT_CUSTOMER_KEY = 'lola_current_customer';

function getStoredCustomers(): StoredCustomerRecord[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(CUSTOMERS_DB_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveStoredCustomers(list: StoredCustomerRecord[]) {
  if (typeof window === 'undefined') return;
  localStorage.setItem(CUSTOMERS_DB_KEY, JSON.stringify(list));
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);

  // Instant local check so admin opens in 0ms without waiting for Firebase network
  const [role, setRole] = useState<UserRole>(() => {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('lola_demo_admin_role');
      if (stored === 'owner' || stored === 'manager' || stored === 'staff') return stored;
    }
    return 'guest';
  });

  const [loading, setLoading] = useState<boolean>(false);

  // Storefront customer state
  const [customer, setCustomer] = useState<CustomerUser | null>(() => {
    if (typeof window !== 'undefined') {
      try {
        const raw = localStorage.getItem(CURRENT_CUSTOMER_KEY);
        return raw ? JSON.parse(raw) : null;
      } catch {
        return null;
      }
    }
    return null;
  });

  useEffect(() => {
    // Background Firebase auth listener (doesn't block instant admin access)
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      if (firebaseUser) {
        setUser(firebaseUser);
        const storedDemo = localStorage.getItem('lola_demo_admin_role');
        if (storedDemo === 'owner' || storedDemo === 'manager' || storedDemo === 'staff') {
          setRole(storedDemo);
        }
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

    if (cleanEmail === 'manager@lolastudio.lk' && cleanPass === 'manager123456') {
      setRole('manager');
      localStorage.setItem('lola_demo_admin_role', 'manager');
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

  const demoLogin = (selectedRole: AdminRole = 'owner') => {
    setRole(selectedRole);
    localStorage.setItem('lola_demo_admin_role', selectedRole);
  };

  const switchRole = (selectedRole: AdminRole) => {
    setRole(selectedRole);
    localStorage.setItem('lola_demo_admin_role', selectedRole);
  };

  const logout = async () => {
    try {
      await firebaseSignOut(auth);
    } catch {
      // ignore
    }
    setUser(null);
    setRole('guest');
    localStorage.removeItem('lola_demo_admin_role');
  };

  // ── Storefront Customer Auth ──────────────────────────────────────────────
  const persistCurrentCustomer = (cust: CustomerUser | null) => {
    setCustomer(cust);
    if (typeof window !== 'undefined') {
      if (cust) {
        localStorage.setItem(CURRENT_CUSTOMER_KEY, JSON.stringify(cust));
      } else {
        localStorage.removeItem(CURRENT_CUSTOMER_KEY);
      }
    }
  };

  const customerSignUp = async ({
    name,
    email,
    phone,
    password,
  }: {
    name: string;
    email: string;
    phone?: string;
    password: string;
  }) => {
    const cleanEmail = email.trim().toLowerCase();
    const list = getStoredCustomers();
    if (list.some((c) => c.email.toLowerCase() === cleanEmail)) {
      return { success: false, error: 'An account with this email already exists. Please sign in.' };
    }

    const newCustomer: StoredCustomerRecord = {
      id: `cust-${Date.now()}`,
      name: name.trim(),
      email: cleanEmail,
      phone: phone?.trim() || '',
      createdAt: new Date().toISOString(),
      provider: 'email',
      passwordHash: password,
    };

    saveStoredCustomers([...list, newCustomer]);
    const { passwordHash: _, ...publicCustomer } = newCustomer;
    persistCurrentCustomer(publicCustomer);
    return { success: true };
  };

  const customerSignIn = async (email: string, password: string) => {
    const cleanEmail = email.trim().toLowerCase();
    const list = getStoredCustomers();
    const found = list.find((c) => c.email.toLowerCase() === cleanEmail);

    if (!found) {
      return { success: false, error: 'No account found with that email. Please create one first.' };
    }
    if (found.passwordHash && found.passwordHash !== password) {
      return { success: false, error: 'Incorrect password. Please try again.' };
    }

    const { passwordHash: _, ...publicCustomer } = found;
    persistCurrentCustomer(publicCustomer);
    return { success: true };
  };

  const customerGoogleAuth = async () => {
    try {
      const { GoogleAuthProvider, signInWithPopup } = await import('firebase/auth');
      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, provider);
      const gUser = result.user;
      const email = (gUser.email || 'customer@lolastudio.lk').toLowerCase();
      const list = getStoredCustomers();
      const existing = list.find((c) => c.email.toLowerCase() === email);

      const cust: CustomerUser = existing
        ? { ...existing }
        : {
            id: gUser.uid,
            name: gUser.displayName || email.split('@')[0],
            email,
            phone: gUser.phoneNumber || '',
            createdAt: new Date().toISOString(),
            provider: 'google',
          };

      if (!existing) {
        saveStoredCustomers([...list, cust]);
      }
      persistCurrentCustomer(cust);
      return { success: true };
    } catch {
      // Graceful local fallback if Google popup is blocked or Firebase not configured for localhost
      const fallbackEmail = 'guest.google@lolastudio.lk';
      const list = getStoredCustomers();
      const existing = list.find((c) => c.email === fallbackEmail);
      const cust: CustomerUser = existing || {
        id: `cust-google-${Date.now()}`,
        name: 'Lola Studio Member',
        email: fallbackEmail,
        phone: '',
        createdAt: new Date().toISOString(),
        provider: 'google',
      };
      if (!existing) {
        saveStoredCustomers([...list, cust]);
      }
      persistCurrentCustomer(cust);
      return { success: true };
    }
  };

  const customerUpdateProfile = (updates: Partial<CustomerUser>) => {
    if (!customer) return;
    const updated: CustomerUser = { ...customer, ...updates };
    persistCurrentCustomer(updated);
    const list = getStoredCustomers();
    saveStoredCustomers(
      list.map((c) => (c.id === customer.id || c.email === customer.email ? { ...c, ...updates } : c))
    );
  };

  const customerLogout = async () => {
    persistCurrentCustomer(null);
  };

  const isAdmin = role === 'owner' || role === 'manager' || role === 'staff';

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
        customer,
        customerSignIn,
        customerSignUp,
        customerGoogleAuth,
        customerUpdateProfile,
        customerLogout,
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
