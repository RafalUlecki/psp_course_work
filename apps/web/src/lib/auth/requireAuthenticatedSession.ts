import type { RequireAuthAuthenticated } from "./types/requireAuth";
import type { RequireAuthSuccess } from "./types/requireAuth";
import type { UnauthorizedHttpResult } from "./types/unauthorizedResult";
import { unauthorizedResult } from "./unauthorizedResult";

export type RequireAuthenticatedSessionResult =
  | RequireAuthAuthenticated
  | UnauthorizedHttpResult;

export const isRequireAuthenticatedSessionOk = (
  result: RequireAuthenticatedSessionResult,
): result is RequireAuthAuthenticated =>
  "skipped" in result && result.skipped === false;

export const requireAuthenticatedSession = (
  auth: RequireAuthSuccess,
): RequireAuthenticatedSessionResult => {
  if (auth.skipped) {
    return unauthorizedResult();
  }

  return auth;
};