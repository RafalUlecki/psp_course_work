import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { UNAUTHORIZED_ERROR } from "../../platform/auth/errors";
import type { RequireAuthSkipped } from "../../platform/auth/types/requireAuth";
import { TEST_CLIENT_A_ID } from "../clients/constants";
import { createMemoryUserPreferencesStore } from "./memoryUserPreferencesStore";
import { handleUserPreferencesRequest } from "./handleUserPreferencesRequest";

const skippedAuth: RequireAuthSkipped = { ok: true, skipped: true };

const memberAuth = {
  ok: true as const,
  skipped: false as const,
  userId: "user-a-member",
  clientId: TEST_CLIENT_A_ID,
  role: "member" as const,
  tokenHash: "hash-member",
};

const adminAuth = {
  ok: true as const,
  skipped: false as const,
  userId: "user-a-admin",
  clientId: TEST_CLIENT_A_ID,
  role: "admin" as const,
  tokenHash: "hash-admin",
};

describe("handleUserPreferencesRequest", () => {
  it("should return defaultLastN 10 when a member has no saved row", async () => {
    const result = await handleUserPreferencesRequest(
      {
        method: "GET",
        bodyText: "",
        auth: memberAuth,
      },
      createMemoryUserPreferencesStore(),
    );

    assert.deepEqual(result, {
      status: 200,
      body: { userId: memberAuth.userId, defaultLastN: 10 },
    });
  });

  it("should persist defaultLastN 5 for a member on PATCH", async () => {
    const store = createMemoryUserPreferencesStore();
    const result = await handleUserPreferencesRequest(
      {
        method: "PATCH",
        bodyText: JSON.stringify({ defaultLastN: 5 }),
        auth: memberAuth,
      },
      store,
    );

    assert.deepEqual(result, {
      status: 200,
      body: { userId: memberAuth.userId, defaultLastN: 5 },
    });
  });

  it("should return saved defaultLastN 5 after a member PATCH and reload", async () => {
    const store = createMemoryUserPreferencesStore();
    await handleUserPreferencesRequest(
      {
        method: "PATCH",
        bodyText: JSON.stringify({ defaultLastN: 5 }),
        auth: memberAuth,
      },
      store,
    );
    const result = await handleUserPreferencesRequest(
      {
        method: "GET",
        bodyText: "",
        auth: memberAuth,
      },
      store,
    );

    assert.deepEqual(result, {
      status: 200,
      body: { userId: memberAuth.userId, defaultLastN: 5 },
    });
  });

  it("should return 401 when PATCH is attempted without a session", async () => {
    const result = await handleUserPreferencesRequest(
      {
        method: "PATCH",
        bodyText: JSON.stringify({ defaultLastN: 5 }),
        auth: skippedAuth,
      },
      createMemoryUserPreferencesStore(),
    );

    assert.deepEqual(result, {
      status: 401,
      body: { error: UNAUTHORIZED_ERROR },
    });
  });

  it("should keep admin and member preferences isolated on the same client", async () => {
    const store = createMemoryUserPreferencesStore();
    await handleUserPreferencesRequest(
      {
        method: "PATCH",
        bodyText: JSON.stringify({ defaultLastN: 5 }),
        auth: adminAuth,
      },
      store,
    );
    const memberResult = await handleUserPreferencesRequest(
      {
        method: "GET",
        bodyText: "",
        auth: memberAuth,
      },
      store,
    );

    assert.deepEqual(memberResult, {
      status: 200,
      body: { userId: memberAuth.userId, defaultLastN: 10 },
    });
  });
});