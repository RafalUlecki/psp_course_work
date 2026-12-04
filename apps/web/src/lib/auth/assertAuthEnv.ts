import { getAuthAccessTokenTtlMinutes } from "./parseAuthAccessTokenTtlMinutes";
import { getAuthRefreshTokenTtlDays } from "./parseAuthRefreshTokenTtlDays";
import { getAuthTokenTtlDays } from "./parseAuthTokenTtlDays";

export const assertAuthEnv = (): void => {
  getAuthTokenTtlDays();
  getAuthAccessTokenTtlMinutes();
  getAuthRefreshTokenTtlDays();
};