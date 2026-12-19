import { createContext, useContext, useEffect, useState } from 'react';
import { getSession, onAuthChange } from '../services/authService.js';

const AuthContext = createContext({ user: null, loading: true });

/** Rend l'utilisateur connecté (ou null) disponible dans toutes les pages. */
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getSession().then((session) => {
      setUser(session?.user ?? null);
      setLoading(false);
    });
    return onAuthChange((session) => setUser(session?.user ?? null));
  }, []);

  return <AuthContext.Provider value={{ user, loading }}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
