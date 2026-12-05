import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { ADMIN_ACCOUNT, ADMIN_TOKEN, adminUser } from "../modules/admin/config/adminAccount";
import { UNAUTHORIZED_EVENT, apiRequest, getStoredToken, storeToken } from "../services/api";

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

  // Restore the session ONCE on first load. (login/register set the user directly,
  // so there is no second /auth/me request after signing in any more.)
  useEffect(() => {
    const stored = getStoredToken();
    if (!stored) {
      setLoading(false);
      return undefined;
    }
    // The built-in admin has no server session: restore it locally.
    if (stored === ADMIN_TOKEN) {
      setUser(adminUser());
      setLoading(false);
      return undefined;
    }
    let active = true;
    apiRequest("/auth/me", { token: stored })
      .then((res) => active && setUser(res.data.user))
      .catch(() => active && clearSession())
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [clearSession]);

  // api.js fires this when the server answers 401 (expired token, deactivated account).
  useEffect(() => {
    window.addEventListener(UNAUTHORIZED_EVENT, clearSession);
    return () => window.removeEventListener(UNAUTHORIZED_EVENT, clearSession);
  }, [clearSession]);

  const saveSession = useCallback((session) => {
    storeToken(session.token);
    setToken(session.token);
    setUser(session.user);
  }, []);

  const register = useCallback(async (formData) => {
    // Account is created only; the user signs in on the login page afterwards.
    const res = await apiRequest("/auth/register", { method: "POST", body: formData });
    return res.data.user;
  }, []);

  const login = useCallback(async (credentials) => {
    // Hardcoded administrator (see modules/admin/config/adminAccount.js). Admins never use the register API.
    if (credentials.email.trim().toLowerCase() === ADMIN_ACCOUNT.email.toLowerCase()) {
      if (credentials.password !== ADMIN_ACCOUNT.password) throw new Error("Invalid email or password.");
      const admin = adminUser();
      saveSession({ token: ADMIN_TOKEN, user: admin });
      return admin;
    }
    const res = await apiRequest("/auth/login", { method: "POST", body: credentials });
    saveSession(res.data);
    return res.data.user;
  }, [saveSession]);

  const logout = useCallback(async () => {
    try {
      if (getStoredToken() !== ADMIN_TOKEN) await apiRequest("/auth/logout", { method: "POST" });
    } catch {
      // Always clear the local session, even if the API is unavailable.
    } finally {
      clearSession();
    }
  }, [clearSession]);

  // Use after a profile edit so the dashboard header updates immediately.
  const updateUser = useCallback((patch) => setUser((current) => (current ? { ...current, ...patch } : current)), []);

  const refreshUser = useCallback(async () => {
    if (getStoredToken() === ADMIN_TOKEN) return adminUser();
    const res = await apiRequest("/auth/me");
    setUser(res.data.user);
    return res.data.user;
  }, []);

  const value = useMemo(
    () => ({ user, token, loading, isAuthenticated: Boolean(user && token), register, login, logout, updateUser, refreshUser }),
    [user, token, loading, register, login, logout, updateUser, refreshUser]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside <AuthProvider>");
  return context;
}
