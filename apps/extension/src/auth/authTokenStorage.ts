import {
  AUTH_SESSION_EXPIRED_STORAGE_KEY,
  AUTH_TOKEN_STORAGE_KEY,
} from "./constants";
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

export const writeAuthToken = async (token: string): Promise<void> => {
  await chrome.storage.local.set({
    [AUTH_TOKEN_STORAGE_KEY]: token,
    [AUTH_SESSION_EXPIRED_STORAGE_KEY]: false,
  });
};

export const clearAuthToken = async (): Promise<void> => {
  await chrome.storage.local.remove(AUTH_TOKEN_STORAGE_KEY);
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