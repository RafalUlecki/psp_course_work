import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { describe, it } from "node:test";

import { TEST_CLIENT_A_ID } from "../../domains/clients/constants";
import { MS_PER_DAY } from "./constants";
import { createToken } from "./createToken";
import { UNAUTHORIZED_ERROR } from "./errors";
import { createMemoryAuthTokenStore } from "./memoryAuthTokenStore";
import { createMemoryUserStore } from "./memoryUserStore";
import { hashPassword } from "./passwordHash";
import {
  guardExtensionApiAccess,
  isExtensionClientOk,
  isGuardExtensionApiAccessOk,
  requireExtensionClient,
} from "./requireExtensionClient";
import type { ExtensionClientConfig } from "./types/requireExtensionClient";

const TEST_KEY = "test-extension-api-key";
const TEST_ORIGIN = "chrome-extension://abababababababababababababababab";
const NOW = new Date("2026-01-01T00:00:00.000Z");
const AFTER_DAY_14 = new Date(NOW.getTime() + 14 * MS_PER_DAY + 1);

const testConfig: ExtensionClientConfig = {
  extensionApiKey: TEST_KEY,
  allowedOrigins: [TEST_ORIGIN],
};

const unauthorized = {
  status: 401 as const,
  body: { error: UNAUTHORIZED_ERROR },
};

const bearer = (rawToken: string): string => `Bearer ${rawToken}`;

const seedAuth = async () => {
  const tokenStore = createMemoryAuthTokenStore();
  const userStore = createMemoryUserStore();
  const user = await userStore.insert({
    id: randomUUID(),
    email: "member-a@test.local",
    passwordHash: await hashPassword({ password: "password" }),
    clientId: TEST_CLIENT_A_ID,
    role: "member",
  });
  const rawToken = await createToken(
    { userId: user.id, clientId: user.clientId, now: NOW, ttlDays: 14 },
    tokenStore,
  );
  return { tokenStore, userStore, rawToken };
};

describe("requireExtensionClient", () => {
  it("should return unauthorized when the key is missing", () => {
    const result = requireExtensionClient(
      {
        hoverateKeyHeader: null,
        originHeader: TEST_ORIGIN,
        extensionOriginHeader: null,
        method: "GET",
      },
      testConfig,
    );

    assert.equal(isExtensionClientOk(result), false);
  });

  it("should return unauthorized when the origin is not allowlisted", () => {
    const result = requireExtensionClient(
      {
        hoverateKeyHeader: TEST_KEY,
        originHeader: "chrome-extension://bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb",
        extensionOriginHeader: null,
        method: "GET",
      },
      testConfig,
    );

    assert.equal(isExtensionClientOk(result), false);
  });

  it("should return ok when the key and origin match", () => {
    const result = requireExtensionClient(
      {
        hoverateKeyHeader: TEST_KEY,
        originHeader: TEST_ORIGIN,
        extensionOriginHeader: null,
        method: "GET",
      },
      testConfig,
    );

    assert.equal(isExtensionClientOk(result), true);
  });

  it("should return ok when the extension origin header matches and Origin is missing", () => {
    const result = requireExtensionClient(
      {
        hoverateKeyHeader: TEST_KEY,
        originHeader: null,
        extensionOriginHeader: TEST_ORIGIN,
        method: "GET",
      },
      testConfig,
    );

    assert.equal(isExtensionClientOk(result), true);
  });
});

describe("guardExtensionApiAccess", () => {
  it("should return unauthorized when the token is valid but the key is wrong", async () => {
    const { rawToken, tokenStore, userStore } = await seedAuth();

    const result = await guardExtensionApiAccess(
      {
        authorizationHeader: bearer(rawToken),
        hoverateKeyHeader: "wrong-key",
        originHeader: TEST_ORIGIN,
        extensionOriginHeader: null,
        now: NOW,
        method: "GET",
        pathname: "/api/hit-rate",
        authRequired: true,
      },
      { extensionConfig: testConfig },
      tokenStore,
      userStore,
    );

    assert.deepEqual(result, unauthorized);
  });

  it("should return unauthorized when the key is valid but both origin headers are missing", async () => {
    const { rawToken, tokenStore, userStore } = await seedAuth();

    const result = await guardExtensionApiAccess(
      {
        authorizationHeader: bearer(rawToken),
        hoverateKeyHeader: TEST_KEY,
        originHeader: null,
        extensionOriginHeader: null,
        now: NOW,
        method: "GET",
        pathname: "/api/hit-rate",
        authRequired: true,
      },
      { extensionConfig: testConfig },
      tokenStore,
      userStore,
    );

    assert.deepEqual(result, unauthorized);
  });

  it("should accept the extension origin header when Origin is missing", async () => {
    const { rawToken, tokenStore, userStore } = await seedAuth();

    const result = await guardExtensionApiAccess(
      {
        authorizationHeader: bearer(rawToken),
        hoverateKeyHeader: TEST_KEY,
        originHeader: null,
        extensionOriginHeader: TEST_ORIGIN,
        now: NOW,
        method: "GET",
        pathname: "/api/hit-rate",
        authRequired: true,
      },
      { extensionConfig: testConfig },
      tokenStore,
      userStore,
    );

    assert.equal(isGuardExtensionApiAccessOk(result), true);
  });

  it("should return unauthorized when the key and origin are valid but the token is missing", async () => {
    const tokenStore = createMemoryAuthTokenStore();
    const userStore = createMemoryUserStore();

    const result = await guardExtensionApiAccess(
      {
        authorizationHeader: null,
        hoverateKeyHeader: TEST_KEY,
        originHeader: TEST_ORIGIN,
        extensionOriginHeader: null,
        now: NOW,
        method: "GET",
        pathname: "/api/hit-rate",
        authRequired: true,
      },
      { extensionConfig: testConfig },
      tokenStore,
      userStore,
    );

    assert.deepEqual(result, unauthorized);
  });

  it("should return an authenticated session when the key, origin, and token are valid", async () => {
    const tokenStore = createMemoryAuthTokenStore();
    const userStore = createMemoryUserStore();
    const user = await userStore.insert({
      id: randomUUID(),
      email: "admin-a@test.local",
      passwordHash: await hashPassword({ password: "password" }),
      clientId: TEST_CLIENT_A_ID,
      role: "admin",
    });
    const rawToken = await createToken(
      { userId: user.id, clientId: user.clientId, now: NOW, ttlDays: 14 },
      tokenStore,
    );

    const result = await guardExtensionApiAccess(
      {
        authorizationHeader: bearer(rawToken),
        hoverateKeyHeader: TEST_KEY,
        originHeader: TEST_ORIGIN,
        extensionOriginHeader: null,
        now: NOW,
        method: "GET",
        pathname: "/api/hit-rate",
        authRequired: true,
      },
      { extensionConfig: testConfig },
      tokenStore,
      userStore,
    );

    assert.equal(isGuardExtensionApiAccessOk(result), true);
  });

  it("should return unauthorized when the key and origin are valid but the token expired", async () => {
    const tokenStore = createMemoryAuthTokenStore();
    const userStore = createMemoryUserStore();
    const user = await userStore.insert({
      id: randomUUID(),
      email: "expired@test.local",
      passwordHash: await hashPassword({ password: "password" }),
      clientId: TEST_CLIENT_A_ID,
      role: "member",
    });
    const rawToken = await createToken(
      { userId: user.id, clientId: user.clientId, now: NOW, ttlDays: 14 },
      tokenStore,
    );

    const result = await guardExtensionApiAccess(
      {
        authorizationHeader: bearer(rawToken),
        hoverateKeyHeader: TEST_KEY,
        originHeader: TEST_ORIGIN,
        extensionOriginHeader: null,
        now: AFTER_DAY_14,
        method: "GET",
        pathname: "/api/hit-rate",
        authRequired: true,
      },
      { extensionConfig: testConfig },
      tokenStore,
      userStore,
    );

    assert.deepEqual(result, unauthorized);
  });
});
