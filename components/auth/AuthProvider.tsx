"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  AUTH_STORAGE_KEY,
  RESET_STORAGE_KEY,
  SESSION_COOKIE,
  USERS_STORAGE_KEY,
  AuthUser,
  ResetRecord,
  StoredUser,
  makeResetToken,
  normalizeEmail,
} from "@/lib/auth";

type RegisterInput = {
  name: string;
  email: string;
  password: string;
};

type AuthContextValue = {
  user: AuthUser | null;
  isLoading: boolean;
  login: (email: string, password: string) => { ok: true } | { ok: false; error: string };
  register: (payload: RegisterInput) => { ok: true } | { ok: false; error: string };
  logout: () => void;
  requestPasswordReset: (email: string) => { ok: true; token?: string };
  resetPassword: (token: string, password: string) => { ok: true } | { ok: false; error: string };
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

function readUsers(): StoredUser[] {
  if (typeof window === "undefined") return [];

  const raw = localStorage.getItem(USERS_STORAGE_KEY);
  if (!raw) return [];

  try {
    return JSON.parse(raw) as StoredUser[];
  } catch {
    return [];
  }
}

function writeUsers(users: StoredUser[]) {
  localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));
}

function readResets(): ResetRecord[] {
  const raw = localStorage.getItem(RESET_STORAGE_KEY);
  if (!raw) return [];

  try {
    return JSON.parse(raw) as ResetRecord[];
  } catch {
    return [];
  }
}

function writeResets(records: ResetRecord[]) {
  localStorage.setItem(RESET_STORAGE_KEY, JSON.stringify(records));
}

function setSessionCookie(active: boolean) {
  if (typeof document === "undefined") return;

  if (active) {
    document.cookie = `${SESSION_COOKIE}=1; path=/; max-age=2592000; samesite=lax`;
    return;
  }

  document.cookie = `${SESSION_COOKIE}=; path=/; max-age=0; samesite=lax`;
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(AUTH_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as AuthUser;
        if (parsed?.email && parsed?.name) {
          setUser(parsed);
          setSessionCookie(true);
        }
      }
    } finally {
      setIsLoading(false);
    }
  }, []);

  const login = useCallback((email: string, password: string) => {
    const normalized = normalizeEmail(email);
    const users = readUsers();
    const found = users.find((candidate) => candidate.email === normalized);

    if (!found || found.password !== password) {
      return { ok: false as const, error: "Invalid email or password." };
    }

    const nextUser = { email: found.email, name: found.name };
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(nextUser));
    setSessionCookie(true);
    setUser(nextUser);

    return { ok: true as const };
  }, []);

  const register = useCallback((payload: RegisterInput) => {
    const normalized = normalizeEmail(payload.email);
    const users = readUsers();

    if (users.some((candidate) => candidate.email === normalized)) {
      return { ok: false as const, error: "Account already exists for this email." };
    }

    const nextUser: StoredUser = {
      name: payload.name.trim(),
      email: normalized,
      password: payload.password,
      createdAt: new Date().toISOString(),
    };

    writeUsers([nextUser, ...users]);

    const activeUser: AuthUser = { name: nextUser.name, email: nextUser.email };
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(activeUser));
    setSessionCookie(true);
    setUser(activeUser);

    return { ok: true as const };
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem(AUTH_STORAGE_KEY);
    setSessionCookie(false);
    setUser(null);
  }, []);

  const requestPasswordReset = useCallback((email: string) => {
    const normalized = normalizeEmail(email);
    const users = readUsers();
    const found = users.find((candidate) => candidate.email === normalized);

    if (!found) {
      return { ok: true as const };
    }

    const allResets = readResets().filter((record) => record.email !== normalized);
    const token = makeResetToken();

    allResets.unshift({
      email: normalized,
      token,
      createdAt: new Date().toISOString(),
    });

    writeResets(allResets);

    return { ok: true as const, token };
  }, []);

  const resetPassword = useCallback((token: string, password: string) => {
    const normalizedToken = token.trim();
    const resets = readResets();
    const foundReset = resets.find((record) => record.token === normalizedToken);

    if (!foundReset) {
      return { ok: false as const, error: "Reset link is invalid or expired." };
    }

    const users = readUsers();
    const nextUsers = users.map((candidate) => {
      if (candidate.email !== foundReset.email) return candidate;
      return {
        ...candidate,
        password,
      };
    });

    writeUsers(nextUsers);
    writeResets(resets.filter((record) => record.token !== normalizedToken));

    return { ok: true as const };
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isLoading,
      login,
      register,
      logout,
      requestPasswordReset,
      resetPassword,
    }),
    [isLoading, login, logout, register, requestPasswordReset, resetPassword, user],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }

  return context;
}
