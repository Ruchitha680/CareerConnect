import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import type { ReactNode } from "react";
import type {
  AuthUser,
  ForgotPasswordResponse,
  RegisterInput,
  RegisterResponse,
  SessionStatus,
} from "../../types/auth";
import * as authApi from "./auth-api";

export interface AuthContextValue {
  status: SessionStatus;
  user: AuthUser | null;
  accessToken: string | null;
  login: (email: string, password: string) => Promise<void>;
  register: (input: RegisterInput) => Promise<RegisterResponse>;
  verifyEmail: (token: string) => Promise<void>;
  forgotPassword: (email: string) => Promise<ForgotPasswordResponse>;
  resetPassword: (token: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<SessionStatus>("loading");
  const [user, setUser] = useState<AuthUser | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const started = useRef(false);

  const restoreSession = useCallback(async () => {
    try {
      const session = await authApi.refreshSession();
      const currentUser = await authApi.getCurrentUser(session.accessToken);
      setAccessToken(session.accessToken);
      setUser(currentUser);
      setStatus("authenticated");
    } catch {
      setAccessToken(null);
      setUser(null);
      setStatus("anonymous");
    }
  }, []);

  useEffect(() => {
    if (started.current) {
      return;
    }
    started.current = true;
    void restoreSession();
  }, [restoreSession]);

  const login = useCallback(async (email: string, password: string) => {
    const result = await authApi.login(email, password);
    setAccessToken(result.accessToken);
    setUser(result.user);
    setStatus("authenticated");
  }, []);

  const register = useCallback(async (input: RegisterInput) => authApi.register(input), []);

  const verifyEmail = useCallback(async (token: string) => authApi.verifyEmail(token), []);

  const forgotPassword = useCallback(async (email: string) => authApi.forgotPassword(email), []);

  const resetPassword = useCallback(
    async (token: string, password: string) => authApi.resetPassword(token, password),
    [],
  );

  const logout = useCallback(async () => {
    try {
      if (accessToken) {
        await authApi.logout(accessToken);
      }
    } finally {
      setAccessToken(null);
      setUser(null);
      setStatus("anonymous");
    }
  }, [accessToken]);

  const value = useMemo<AuthContextValue>(
    () => ({
      status,
      user,
      accessToken,
      login,
      register,
      verifyEmail,
      forgotPassword,
      resetPassword,
      logout,
    }),
    [
      status,
      user,
      accessToken,
      login,
      register,
      verifyEmail,
      forgotPassword,
      resetPassword,
      logout,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }
  return context;
}
