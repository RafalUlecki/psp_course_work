import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { USER_ROLE_ADMIN } from "psp_course_work/shared/auth/userRole";

import {
  isRequireAuthenticatedSessionOk,
  requireAuthenticatedSession,
} from "./requireAuthenticatedSession";

describe("requireAuthenticatedSession", () => {
  it("should return unauthorized when auth was skipped", () => {
    const result = requireAuthenticatedSession({ ok: true, skipped: true });

    assert.equal(isRequireAuthenticatedSessionOk(result), false);
  });

  it("should return the session when auth was not skipped", () => {
    const result = requireAuthenticatedSession({
      ok: true,
      skipped: false,
      userId: "user-1",
      clientId: "client-1",
      role: USER_ROLE_ADMIN,
      tokenHash: "hash",
    });

    assert.equal(isRequireAuthenticatedSessionOk(result), true);
  });
});