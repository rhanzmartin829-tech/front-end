import { ReactNode, createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { authApi } from "../api/auth";
import { ApiError, setUnauthorizedHandler, tokenStore } from "../api/http";
import type { Session, User, UserPayload } from "../types";

interface AuthState {
  user: User | null;
  roleEnabled: boolean;
  canManageUsers: boolean;
  loading: boolean; // true while we check a saved token on page load
  notice: string; // message for the login page (e.g. "session expired")
  login: (email: string, password: string) => Promise<void>;
  register: (payload: UserPayload) => Promise<void>;
  logout: () => void;
  refresh: () => Promise<void>;
}

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [roleEnabled, setRoleEnabled] = useState(false);
  const [canManageUsers, setCanManageUsers] = useState(false);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState("");

  const applySession = useCallback((session: Session) => {
    if (session.token) tokenStore.set(session.token);
    setUser(session.user);
    setRoleEnabled(session.roleEnabled);
    setCanManageUsers(session.canManageUsers);
    setNotice("");
  }, []);

  const clearSession = useCallback(() => {
    tokenStore.clear();
    setUser(null);
    setRoleEnabled(false);
    setCanManageUsers(false);
  }, []);

  // If any request gets a 401, log out and explain why.
  useEffect(() => {
    setUnauthorizedHandler(() => {
      clearSession();
      setNotice("Your session has expired. Please log in again.");
    });
    return () => setUnauthorizedHandler(null);
  }, [clearSession]);

  // On page load: if a token is saved, ask the backend who we are.
  useEffect(() => {
    if (!tokenStore.get()) {
      setLoading(false);
      return;
    }
    authApi
      .me()
      .then((res) => applySession(res.data))
      .catch((err) => {
        if (err instanceof ApiError && err.status === 401) return; // handled above
        setNotice(err instanceof Error ? err.message : "Could not check your session.");
      })
      .finally(() => setLoading(false));
  }, [applySession]);

  const login = useCallback(
    async (email: string, password: string) => {
      const res = await authApi.login(email, password);
      applySession(res.data);
    },
    [applySession]
  );

  const register = useCallback(
    async (payload: UserPayload) => {
      const res = await authApi.register(payload);
      applySession(res.data); // registering also logs you in
    },
    [applySession]
  );

  const logout = useCallback(() => {
    clearSession();
    setNotice("");
  }, [clearSession]);

  const refresh = useCallback(async () => {
    const res = await authApi.me();
    applySession(res.data);
  }, [applySession]);

  const value = useMemo(
    () => ({ user, roleEnabled, canManageUsers, loading, notice, login, register, logout, refresh }),
    [user, roleEnabled, canManageUsers, loading, notice, login, register, logout, refresh]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthState {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}
