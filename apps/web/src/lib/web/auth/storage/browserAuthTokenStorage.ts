import { AUTH_TOKEN_STORAGE_KEY } from "../constants";
import type { AuthTokenStorage } from "./types/authTokenStorage";

type AuthTokenListener = () => void;

const authTokenListeners = new Set<AuthTokenListener>();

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

const notifyAuthTokenListeners = (): void => {
  authTokenListeners.forEach((listener) => {
    listener();
  });
};

export const subscribeBrowserAuthToken = (
  onStoreChange: () => void,
): (() => void) => {
  authTokenListeners.add(onStoreChange);

  const onStorage = (event: StorageEvent): void => {
    if (event.key === null || event.key === AUTH_TOKEN_STORAGE_KEY) {
      onStoreChange();
    }
  };

  window.addEventListener("storage", onStorage);

  return () => {
    authTokenListeners.delete(onStoreChange);
    window.removeEventListener("storage", onStorage);
  };
};

export const readBrowserAuthTokenSnapshot = (): string | null =>
  readTokenFromLocalStorage();

export const serverBrowserAuthTokenSnapshot = (): string | null => null;

export const browserAuthTokenStorage: AuthTokenStorage = {
  readToken: readTokenFromLocalStorage,
  writeToken: (token: string): void => {
    writeTokenToLocalStorage(token);
    notifyAuthTokenListeners();
  },
  clearToken: (): void => {
    clearTokenFromLocalStorage();
    notifyAuthTokenListeners();
  },
};