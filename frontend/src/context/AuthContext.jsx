import { createContext, useContext, useEffect, useMemo, useState } from "react";

import * as authService from "../services/authService.js";
const AuthContext = createContext(null);
const tokenKey = "bundelkhand-token";
function getToken() {
  return localStorage.getItem(tokenKey) || sessionStorage.getItem(tokenKey);
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    if (!getToken()) {
      setLoading(false);
      return;
    }
    authService
      .getCurrentUser()
      .then(setUser)
      .catch(() => {
        localStorage.removeItem(tokenKey);
        sessionStorage.removeItem(tokenKey);
      })
      .finally(() => setLoading(false));
  }, []);
  const value = useMemo(
    () => ({
      user,
      loading,
      login: async (credentials, rememberMe = false) => {
        const result = await authService.login(credentials);
        localStorage.removeItem(tokenKey);
        sessionStorage.removeItem(tokenKey);
        (rememberMe ? localStorage : sessionStorage).setItem(
          tokenKey,
          result.token,
        );
        setUser(result.user);
        return result.user;
      },
      register: async (details, rememberMe = true) => {
        const result = await authService.register(details);
        (rememberMe ? localStorage : sessionStorage).setItem(
          tokenKey,
          result.token,
        );
        setUser(result.user);
        return result.user;
      },
      logout: async () => {
        try {
          if (user) await authService.logout();
        } finally {
          localStorage.removeItem(tokenKey);
          sessionStorage.removeItem(tokenKey);
          setUser(null);
        }
      },
    }),
    [user, loading],
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) throw new Error("useAuth must be used within AuthProvider");
  return value;
}
