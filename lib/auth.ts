export const AUTH_STORAGE_KEY = "newssense_auth";
export const USERS_STORAGE_KEY = "newssense_users";
export const RESET_STORAGE_KEY = "newssense_reset_tokens";
export const SESSION_COOKIE = "newssense_session";

export type AuthUser = {
  email: string;
  name: string;
};

export type StoredUser = AuthUser & {
  password: string;
  createdAt: string;
};

export type ResetRecord = {
  email: string;
  token: string;
  createdAt: string;
};

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function makeResetToken(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID().replace(/-/g, "");
  }

  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}
