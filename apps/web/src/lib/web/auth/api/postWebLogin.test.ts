import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { INVALID_CREDENTIALS_ERROR } from "@/src/lib/platform/auth/errors";

import { postWebLogin } from "./postWebLogin";

const validExtensionLessLogin = async (
  status: number,
  body: string,
): Promise<Response> =>
  new Response(body, {
    status,
    headers: { "Content-Type": "application/json" },
  });

describe("postWebLogin", () => {
  it("should return token when login succeeds", async () => {
    const result = await postWebLogin({
      email: "admin-a@hoverate.local",
      password: "password-admin-a",
      loginPath: "/api/auth/login",
      fetchImpl: async () =>
        validExtensionLessLogin(
          200,
          JSON.stringify({
            token: "abc123",
            refreshToken: "refresh-abc",
            accessExpiresAt: "2026-01-01T00:15:00.000Z",
          }),
        ),
    });

    assert.deepEqual(result, {
      ok: true,
      token: "abc123",
      refreshToken: "refresh-abc",
      accessExpiresAt: "2026-01-01T00:15:00.000Z",
    });
  });

  it("should return invalid_credentials when the API responds with 401", async () => {
    const result = await postWebLogin({
      email: "admin-a@hoverate.local",
      password: "wrong",
      loginPath: "/api/auth/login",
      fetchImpl: async () =>
        validExtensionLessLogin(
          401,
          JSON.stringify({ error: INVALID_CREDENTIALS_ERROR }),
        ),
    });

    assert.deepEqual(result, { ok: false, kind: "invalid_credentials" });
  });

  it("should return unexpected when the success body has no token", async () => {
    const result = await postWebLogin({
      email: "admin-a@hoverate.local",
      password: "password-admin-a",
      loginPath: "/api/auth/login",
      fetchImpl: async () => validExtensionLessLogin(200, JSON.stringify({})),
    });

    assert.deepEqual(result, { ok: false, kind: "unexpected" });
  });
});