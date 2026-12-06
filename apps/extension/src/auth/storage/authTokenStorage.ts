import {
  AUTH_ACCESS_EXPIRES_AT_STORAGE_KEY,
  AUTH_REFRESH_TOKEN_STORAGE_KEY,
  AUTH_SESSION_EXPIRED_STORAGE_KEY,
  AUTH_TOKEN_STORAGE_KEY,
} from "../constants";
import type { AuthTokenStorage } from "./types/authTokenStorage";

export const parseStoredAuthToken = (value: unknown): string | null => {
  if (typeof value !== "string" || value.length === 0) {
    return null;
  }

  return value;
};

export const readAuthToken = async (): Promise<string | null> => {
  const result = await chrome.storage.local.get(AUTH_TOKEN_STORAGE_KEY);
  const value = result[AUTH_TOKEN_STORAGE_KEY];

  return parseStoredAuthToken(value);
};

export const readRefreshToken = async (): Promise<string | null> => {
  const result = await chrome.storage.local.get(AUTH_REFRESH_TOKEN_STORAGE_KEY);
  const value = result[AUTH_REFRESH_TOKEN_STORAGE_KEY];

  return parseStoredAuthToken(value);
};

export const readAccessExpiresAt = async (): Promise<string | null> => {
  const result = await chrome.storage.local.get(
    AUTH_ACCESS_EXPIRES_AT_STORAGE_KEY,
  );
  const value = result[AUTH_ACCESS_EXPIRES_AT_STORAGE_KEY];

  return parseStoredAuthToken(value);
};

export const writeAuthSession = async (props: {
  accessToken: string;
  refreshToken: string | null;
  accessExpiresAt: string | null;
}): Promise<void> => {
  const { accessToken, refreshToken, accessExpiresAt } = props;
  const payload: Record<string, string | boolean> = {
    [AUTH_TOKEN_STORAGE_KEY]: accessToken,
    [AUTH_SESSION_EXPIRED_STORAGE_KEY]: false,
  };

  if (refreshToken !== null) {
    payload[AUTH_REFRESH_TOKEN_STORAGE_KEY] = refreshToken;
  }

  if (accessExpiresAt !== null) {
    payload[AUTH_ACCESS_EXPIRES_AT_STORAGE_KEY] = accessExpiresAt;
  }

  await chrome.storage.local.set(payload);
};

export const writeAuthToken = async (token: string): Promise<void> => {
  await writeAuthSession({
    accessToken: token,
    refreshToken: null,
    accessExpiresAt: null,
  });
};

export const clearAuthToken = async (): Promise<void> => {
  await chrome.storage.local.remove([
    AUTH_TOKEN_STORAGE_KEY,
    AUTH_REFRESH_TOKEN_STORAGE_KEY,
    AUTH_ACCESS_EXPIRES_AT_STORAGE_KEY,
  ]);
};

export const markAuthSessionExpired = async (): Promise<void> => {
  await chrome.storage.local.set({
    [AUTH_SESSION_EXPIRED_STORAGE_KEY]: true,
  });
  await clearAuthToken();
};

export const readAuthSessionExpired = async (): Promise<boolean> => {
  const result = await chrome.storage.local.get(
    AUTH_SESSION_EXPIRED_STORAGE_KEY,
  );
  return result[AUTH_SESSION_EXPIRED_STORAGE_KEY] === true;
};

export const clearAuthSessionExpired = async (): Promise<void> => {
  await chrome.storage.local.remove(AUTH_SESSION_EXPIRED_STORAGE_KEY);
};

export const createAuthTokenStorage = (): AuthTokenStorage => ({
  readAuthToken,
  writeAuthToken,
  clearAuthToken,
});