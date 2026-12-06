import { AUTH_ACCESS_EXPIRES_HANDOFF_STORAGE_KEY } from "../constants";

const readExpiresFromSessionStorage = (): string | null => {
  if (typeof window === "undefined") {
    return null;
  }
  return window.sessionStorage.getItem(AUTH_ACCESS_EXPIRES_HANDOFF_STORAGE_KEY);
};

const writeExpiresToSessionStorage = (accessExpiresAt: string): void => {
  window.sessionStorage.setItem(
    AUTH_ACCESS_EXPIRES_HANDOFF_STORAGE_KEY,
    accessExpiresAt,
  );
};

const clearExpiresFromSessionStorage = (): void => {
  window.sessionStorage.removeItem(AUTH_ACCESS_EXPIRES_HANDOFF_STORAGE_KEY);
};

export const browserAuthAccessExpiresHandoffStorage = {
  readAccessExpiresAt: readExpiresFromSessionStorage,
  writeAccessExpiresAt: writeExpiresToSessionStorage,
  clearAccessExpiresAt: clearExpiresFromSessionStorage,
};