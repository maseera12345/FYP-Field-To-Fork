import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { apiRequest, getStoredToken, storeToken } from "../services/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => getStoredToken());
  const [loading, setLoading] = useState(Boolean(getStoredToken()));

  const clearSession = useCallback(() => {
    storeToken(null);
    setToken(null);
    setUser(null);
  }, []);

  useEffect(() => {
    let active = true;

    async function loadCurrentUser() {
      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const response = await apiRequest("/auth/me", { token });
        if (active) setUser(response.data.user);
      } catch {
        if (active) clearSession();
      } finally {
        if (active) setLoading(false);
      }
    }

    loadCurrentUser();
    return () => {
      active = false;
    };
  }, [token, clearSession]);

  const saveSession = useCallback((session) => {
    storeToken(session.token);
    setToken(session.token);
    setUser(session.user);
  }, []);

  const register = useCallback(async (formData) => {
    const response = await apiRequest("/auth/register", {
      method: "POST",
      body: formData,
    });
    saveSession(response.data);
    return response.data.user;
  }, [saveSession]);

  const login = useCallback(async (credentials) => {
    const response = await apiRequest("/auth/login", {
      method: "POST",
      body: credentials,
    });
    saveSession(response.data);
    return response.data.user;
  }, [saveSession]);

  const logout = useCallback(async () => {
    try {
      if (token) {
        await apiRequest("/auth/logout", { method: "POST", token });
      }
    } catch {
      // Always clear the local session, even if the API is temporarily unavailable.
    } finally {
      clearSession();
    }
  }, [token, clearSession]);

  const value = useMemo(
    () => ({ user, token, loading, isAuthenticated: Boolean(user && token), register, login, logout }),
    [user, token, loading, register, login, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside <AuthProvider>");
  return context;
}
