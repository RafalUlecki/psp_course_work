import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { describe, it } from "node:test";

import { createToken } from "../../platform/auth/token/createToken";
import { UNAUTHORIZED_ERROR } from "../../platform/auth/errors";
import { createMemoryAuthTokenStore } from "../../platform/auth/stores/memoryAuthTokenStore";
import { createMemoryUserStore } from "../../platform/auth/stores/memoryUserStore";
import { hashPassword } from "../../platform/auth/env/passwordHash";
import type { ExtensionClientConfig } from "../../platform/auth/extension/types/requireExtensionClient";
import { guardWatchlistApiAccess } from "./guardWatchlistApiAccess";

const TEST_KEY = "test-extension-api-key";
const TEST_ORIGIN = "chrome-extension://abababababababababababababababab";
const NOW = new Date("2026-01-01T00:00:00.000Z");

const testConfig: ExtensionClientConfig = {
  extensionApiKey: TEST_KEY,
  allowedOrigins: [TEST_ORIGIN],
};

const bearer = (rawToken: string): string => `Bearer ${rawToken}`;

describe("guardWatchlistApiAccess", () => {
  it("should return an authenticated session for a web Bearer token without extension headers", async () => {
    const tokenStore = createMemoryAuthTokenStore();
    const userStore = createMemoryUserStore();
    const user = await userStore.insert({
      id: randomUUID(),
      email: "member-a@test.local",
      passwordHash: await hashPassword({ password: "password" }),
      role: "member",
    });
    const rawToken = await createToken(
      { userId: user.id, now: NOW, ttlDays: 14 },
      tokenStore,
    );

    const result = await guardWatchlistApiAccess(
      {
        authorizationHeader: bearer(rawToken),
        hoverateKeyHeader: null,
        originHeader: null,
        extensionOriginHeader: null,
        now: NOW,
        method: "GET",
        pathname: "/api/watchlist",
        authRequired: true,
      },
      { extensionConfig: testConfig },
      tokenStore,
      userStore,
    );

    assert.deepEqual(
      "skipped" in result && result.skipped === false
        ? { userId: result.userId, role: result.role }
        : result,
      { userId: user.id, role: "member" },
    );
  });

  it("should verify a Bearer token when global AUTH_REQUIRED is off", async () => {
    const tokenStore = createMemoryAuthTokenStore();
    const userStore = createMemoryUserStore();
    const user = await userStore.insert({
      id: randomUUID(),
      email: "member-b@test.local",
      passwordHash: await hashPassword({ password: "password" }),
      role: "member",
    });
    const rawToken = await createToken(
      { userId: user.id, now: NOW, ttlDays: 14 },
      tokenStore,
    );

    const result = await guardWatchlistApiAccess(
      {
        authorizationHeader: bearer(rawToken),
        hoverateKeyHeader: null,
        originHeader: "http://localhost:3000",
        extensionOriginHeader: null,
        now: NOW,
        method: "GET",
        pathname: "/api/watchlist",
        authRequired: false,
      },
      { extensionConfig: testConfig },
      tokenStore,
      userStore,
    );

    assert.deepEqual(
      "skipped" in result && result.skipped === false
        ? { userId: result.userId, role: result.role }
        : result,
      { userId: user.id, role: "member" },
    );
  });

  it("should return 401 for a web request without a Bearer token", async () => {
    const tokenStore = createMemoryAuthTokenStore();
    const userStore = createMemoryUserStore();

    const result = await guardWatchlistApiAccess(
      {
        authorizationHeader: null,
        hoverateKeyHeader: null,
        originHeader: "http://localhost:3000",
        extensionOriginHeader: null,
        now: NOW,
        method: "GET",
        pathname: "/api/watchlist",
        authRequired: true,
      },
      { extensionConfig: testConfig },
      tokenStore,
      userStore,
    );

    assert.deepEqual(result, {
      status: 401,
      body: { error: UNAUTHORIZED_ERROR },
    });
  });
});