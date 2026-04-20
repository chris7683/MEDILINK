import React, { createContext, useContext, useState, useCallback, useEffect, ReactNode } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { auth, db } from '@/src/config/firebase';
import { UserProfile } from '@/src/types';
import { authService } from '@/src/services';

interface AuthState {
  user: UserProfile | null;
  isLoading: boolean;
  isInitialized: boolean;
  clinicName: string;
}

interface AuthContextValue extends AuthState {
  login: (email: string, password: string) => Promise<UserProfile>;
  signUp: (email: string, password: string, firstName: string, lastName: string) => Promise<UserProfile>;
  signUpCenter: (data: { email: string; password: string; firstName: string; lastName: string; centerName: string; centerType: 'clinic' | 'lab' | 'radiology' }) => Promise<void>;
  logout: () => Promise<void>;
  checkSession: () => Promise<UserProfile | null>;
  updateUser: (partial: Partial<UserProfile>) => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthState>({
    user: null,
    isLoading: false,
    isInitialized: false,
    clinicName: 'MediLink',
  });

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        try {
          const snap = await getDoc(doc(db, 'users', firebaseUser.uid));
          let user: UserProfile | null = null;
          if (snap.exists()) {
            const data = snap.data();
            console.log('[AuthContext] raw Firestore data keys:', Object.keys(data), 'linkedDoctorId:', data.linkedDoctorId);
            user = { id: snap.id, ...data, role: (data.role ?? '').trim() } as UserProfile;
          }
          setState(s => ({ ...s, user, isInitialized: true }));
        } catch {
          setState(s => ({ ...s, user: null, isInitialized: true }));
        }
      } else {
        setState(s => ({ ...s, user: null, isInitialized: true }));
      }
    });
    return unsubscribe;
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    setState(s => ({ ...s, isLoading: true }));
    try {
      const user = await authService.login(email, password);
      setState(s => ({ ...s, user, isLoading: false }));
      return user;
    } catch (e) {
      setState(s => ({ ...s, isLoading: false }));
      throw e;
    }
  }, []);

  const signUp = useCallback(async (email: string, password: string, firstName: string, lastName: string) => {
    setState(s => ({ ...s, isLoading: true }));
    try {
      const user = await authService.signUp(email, password, firstName, lastName);
      setState(s => ({ ...s, user, isLoading: false }));
      return user;
    } catch (e) {
      setState(s => ({ ...s, isLoading: false }));
      throw e;
    }
  }, []);

  const signUpCenter = useCallback(async (data: { email: string; password: string; firstName: string; lastName: string; centerName: string; centerType: 'clinic' | 'lab' | 'radiology' }) => {
    setState(s => ({ ...s, isLoading: true }));
    try {
      await authService.signUpCenter(data);
      setState(s => ({ ...s, isLoading: false }));
    } catch (e) {
      setState(s => ({ ...s, isLoading: false }));
      throw e;
    }
  }, []);

  const updateUser = useCallback((partial: Partial<UserProfile>) => {
    setState(s => s.user ? { ...s, user: { ...s.user, ...partial } } : s);
  }, []);

  const logout = useCallback(async () => {
    await authService.logout();
    setState(s => ({ ...s, user: null }));
  }, []);

  // No-op: session is now managed by onAuthStateChanged
  const checkSession = useCallback(async (): Promise<UserProfile | null> => {
    return state.user;
  }, [state.user]);

  return (
    <AuthContext.Provider value={{ ...state, login, signUp, signUpCenter, logout, checkSession, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
