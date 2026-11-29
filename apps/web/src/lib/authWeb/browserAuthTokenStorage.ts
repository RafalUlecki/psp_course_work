import { AUTH_TOKEN_STORAGE_KEY } from "./constants";
import type { AuthTokenStorage } from "./types/authTokenStorage";

const readTokenFromLocalStorage = (): string | null => {
  if (typeof window === "undefined") {
    return null;
  }
  return window.localStorage.getItem(AUTH_TOKEN_STORAGE_KEY);
};

const writeTokenToLocalStorage = (token: string): void => {
  window.localStorage.setItem(AUTH_TOKEN_STORAGE_KEY, token);
};

const clearTokenFromLocalStorage = (): void => {
  window.localStorage.removeItem(AUTH_TOKEN_STORAGE_KEY);
};

export const browserAuthTokenStorage: AuthTokenStorage = {
  readToken: readTokenFromLocalStorage,
  writeToken: writeTokenToLocalStorage,
  clearToken: clearTokenFromLocalStorage,
};