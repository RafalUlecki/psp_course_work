export const AUTH_TOKEN_STORAGE_KEY = "authToken";
export const AUTH_REFRESH_TOKEN_STORAGE_KEY = "authRefreshToken";
export const AUTH_ACCESS_EXPIRES_AT_STORAGE_KEY = "authAccessExpiresAt";
export const AUTH_SESSION_EXPIRED_STORAGE_KEY = "authSessionExpired";

export const AUTH_TOKEN_MESSAGE_TYPE = "prophover:auth-token" as const;

export const START_SIGN_IN_MESSAGE = "PROPHOVER_START_SIGN_IN" as const;
export const SIGN_OUT_MESSAGE = "PROPHOVER_SIGN_OUT" as const;
export const FETCH_PROFILE_MESSAGE = "PROPHOVER_FETCH_PROFILE" as const;

export const AUTH_REVOKE_API_PATH = "/api/auth/revoke";
export const AUTH_REFRESH_API_PATH = "/api/auth/refresh";
export const AUTH_ME_API_PATH = "/api/me";

export const ACCESS_TOKEN_REFRESH_BUFFER_MS = 60 * 1000;

export const AUTH_SIGN_IN_PATH = "/auth/sign-in";

export const PENDING_AUTH_STATE_TTL_MS = 10 * 60 * 1000;

export const HIT_RATE_CARD_SIGN_IN_PROMPT = "Sign in to see hit rates";
export const HIT_RATE_CARD_SESSION_EXPIRED_TITLE =
  "Session expired, sign in again";
export const HIT_RATE_CARD_TOKEN_TTL_HINT = "Sessions refresh automatically.";

export const SIGN_IN_LAUNCH_FAILED_HINT =
  "Could not open sign-in. Reload the extension, then try again.";