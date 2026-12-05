export const LOGIN_API_PATH = "/api/auth/login";
export const REGISTER_API_PATH = "/api/auth/register";

export const AUTH_SIGN_IN_PATH = "/auth/sign-in";
export const AUTH_REGISTER_PATH = "/auth/register";
export const AUTH_SUCCESS_PATH = "/auth/success";

export const AUTH_TOKEN_STORAGE_KEY = "prophoverAuthToken";
export const AUTH_REFRESH_HANDOFF_STORAGE_KEY = "prophoverAuthRefreshHandoff";
export const AUTH_ACCESS_EXPIRES_HANDOFF_STORAGE_KEY =
  "prophoverAuthAccessExpiresHandoff";

export const PROPHOVER_AUTH_TOKEN_MESSAGE_TYPE = "prophover:auth-token";

export const EXTENSION_FLOW_QUERY_VALUE = "1";

export const CHROME_EXTENSION_ID_PATTERN = /^[a-p]{32}$/;

export const HANDOFF_STATE_MAX_LENGTH = 128;

export const WRONG_CREDENTIALS_UI_ERROR = "Wrong email or password.";

export const SIGN_IN_NETWORK_UI_ERROR =
  "Could not reach the server. Start the API (e.g. docker compose up) and try again.";

export const SIGN_IN_UNEXPECTED_UI_ERROR =
  "Sign-in failed. Try again in a moment.";

export const REGISTER_EMAIL_TAKEN_UI_ERROR =
  "An account with this email already exists.";

export const REGISTER_UNEXPECTED_UI_ERROR =
  "Registration failed. Try again in a moment.";

export const EXTENSION_UNREACHABLE_NOTE =
  "We could not reach the Hoverate extension. Close this tab, return to your event page, and try Sign in from the hover card again.";