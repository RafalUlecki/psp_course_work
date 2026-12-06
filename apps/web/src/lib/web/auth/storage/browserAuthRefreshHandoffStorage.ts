import { AUTH_REFRESH_HANDOFF_STORAGE_KEY } from "../constants";

const readRefreshFromSessionStorage = (): string | null => {
  if (typeof window === "undefined") {
    return null;
  }
  return window.sessionStorage.getItem(AUTH_REFRESH_HANDOFF_STORAGE_KEY);
};

const writeRefreshToSessionStorage = (refreshToken: string): void => {
  window.sessionStorage.setItem(AUTH_REFRESH_HANDOFF_STORAGE_KEY, refreshToken);
};

const clearRefreshFromSessionStorage = (): void => {
  window.sessionStorage.removeItem(AUTH_REFRESH_HANDOFF_STORAGE_KEY);
};

export const browserAuthRefreshHandoffStorage = {
  readRefreshToken: readRefreshFromSessionStorage,
  writeRefreshToken: writeRefreshToSessionStorage,
  clearRefreshToken: clearRefreshFromSessionStorage,
};