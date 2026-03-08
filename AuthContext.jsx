import React, { createContext, useContext, useState, useEffect } from 'react';
import { auth } from '../firebase';
import { onAuthStateChanged } from 'firebase/auth';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem('mr_user')); } catch { return null; }
  });

  // BUG 10 FIX: Listen to Firebase Auth state.
  // If user is deleted from Firebase Auth, log them out automatically.
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (firebaseUser) => {
      if (!firebaseUser) {
        // Firebase says no user — clear local state
        const stored = JSON.parse(localStorage.getItem('mr_user') || 'null');
        // Only force logout if they used email/google auth (not admin email login)
        if (stored && stored.role !== 'admin') {
          setUser(null);
          localStorage.removeItem('mr_user');
        }
      }
    });
    return () => unsub();
  }, []);

  const login = (userData) => {
    setUser(userData);
    localStorage.setItem('mr_user', JSON.stringify(userData));
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('mr_user');
    try { auth.signOut(); } catch(e) {}
  };

  const verify = () => {
    const updated = { ...user, verified: true };
    setUser(updated);
    localStorage.setItem('mr_user', JSON.stringify(updated));
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, verify }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() { return useContext(AuthContext); }
