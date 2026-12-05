import { forbiddenResult } from "./forbiddenResult";
import { isAdminAuth } from "./isAdminAuth";
import {
  isRequireAuthenticatedSessionOk,
  requireAuthenticatedSession,
} from "./requireAuthenticatedSession";
import type { RequireAuthSuccess } from "./types/requireAuth";
import type { RequireAdminSessionResult } from "./types/requireAdminSession";

export const isRequireAdminSessionOk = (
  result: RequireAdminSessionResult,
): result is Extract<RequireAdminSessionResult, { ok: true }> =>
  "ok" in result && result.ok === true;

export const requireAdminSession = (
  auth: RequireAuthSuccess,
): RequireAdminSessionResult => {
  const session = requireAuthenticatedSession(auth);

  if (!isRequireAuthenticatedSessionOk(session)) {
    return session;
  }

  if (!isAdminAuth(session)) {
    return forbiddenResult();
  }

  return {
    ok: true,
    userId: session.userId,
    clientId: session.clientId,
  };
};
