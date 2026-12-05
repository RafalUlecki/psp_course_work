export const UNAUTHORIZED_ERROR = "unauthorized" as const;
export const FORBIDDEN_ERROR = "forbidden" as const;
export const INVALID_CREDENTIALS_ERROR = "invalid_credentials" as const;
export { INVALID_JSON_BODY_ERROR } from "psp_course_work/shared/http/errors";
export const INVALID_LOGIN_BODY_ERROR = "Invalid login body.";
export const MISSING_EMAIL_ERROR = "Missing email.";
export const INVALID_EMAIL_ERROR = "Invalid email.";
export const MISSING_PASSWORD_ERROR = "Missing password.";
export const PASSWORD_TOO_SHORT_ERROR =
  "Password must be at least 8 characters.";
export const REGISTRATION_MIN_PASSWORD_LENGTH = 8;
export const INVALID_REGISTER_BODY_ERROR = "Invalid registration body.";
export const EMAIL_ALREADY_REGISTERED_ERROR = "email_already_registered";
export const INVALID_AUTH_TOKEN_TTL_DAYS_ERROR =
  "AUTH_TOKEN_TTL_DAYS must be a number of days greater than or equal to 1.";
export const INVALID_AUTH_ACCESS_TOKEN_TTL_MINUTES_ERROR =
  "AUTH_ACCESS_TOKEN_TTL_MINUTES must be a number of minutes greater than or equal to 1.";
export const INVALID_AUTH_REFRESH_TOKEN_TTL_DAYS_ERROR =
  "AUTH_REFRESH_TOKEN_TTL_DAYS must be a number of days greater than or equal to 1.";
export const INVALID_REFRESH_BODY_ERROR = "Invalid refresh body.";
export const MISSING_REFRESH_TOKEN_ERROR = "Missing refresh token.";
export const INVALID_REFRESH_TOKEN_ERROR = "invalid_refresh_token" as const;
