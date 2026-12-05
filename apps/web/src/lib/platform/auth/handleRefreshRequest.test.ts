import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { describe, it } from "node:test";

import { TEST_CLIENT_A_ID } from "../../domains/clients/constants";
import { MS_PER_MINUTE } from "./constants";
import { createAuthTokenPair } from "./createAuthTokenPair";
import { handleAuthRevokeRequest } from "./handleAuthRevokeRequest";
import { handleRefreshRequest } from "./handleRefreshRequest";
import { createMemoryAuthTokenStore } from "./memoryAuthTokenStore";
import { createMemoryUserStore } from "./memoryUserStore";
import { hashPassword } from "./passwordHash";
import { isRequireAuthOk, requireAuth } from "./requireAuth";
import { verifyToken } from "./verifyToken";

const NOW = new Date("2026-01-01T00:00:00.000Z");
const AFTER_ACCESS_TTL = new Date(NOW.getTime() + 16 * MS_PER_MINUTE);

const bearer = (rawToken: string): string => `Bearer ${rawToken}`;

const seedPair = async () => {
  const store = createMemoryAuthTokenStore();
  const userStore = createMemoryUserStore();
  const user = await userStore.insert({
    id: randomUUID(),
    email: "member@test.local",
    passwordHash: await hashPassword({ password: "password" }),
    clientId: TEST_CLIENT_A_ID,
    role: "member",
  });
  const pair = await createAuthTokenPair(
    {
      userId: user.id,
      clientId: user.clientId,
      now: NOW,
      accessTtlMinutes: 15,
      refreshTtlDays: 30,
    },
    store,
  );
  return { store, userStore, user, pair };
};

describe("handleRefreshRequest", () => {
  it("should return a new access and refresh pair when the refresh token is valid", async () => {
    const { store, pair } = await seedPair();
    const result = await handleRefreshRequest(
      {
        bodyText: JSON.stringify({ refreshToken: pair.refreshToken }),
        now: NOW,
      },
      store,
    );
    const body = result.status === 200 ? result.body : null;

    assert.equal(typeof body?.token, "string");
  });

  it("should fail when the same refresh token is used twice", async () => {
    const { store, pair } = await seedPair();
    await handleRefreshRequest(
      {
        bodyText: JSON.stringify({ refreshToken: pair.refreshToken }),
        now: NOW,
      },
      store,
    );
    const second = await handleRefreshRequest(
      {
        bodyText: JSON.stringify({ refreshToken: pair.refreshToken }),
        now: NOW,
      },
      store,
    );

    assert.equal(second.status, 401);
  });

  it("should revoke the token family when a revoked refresh token is replayed", async () => {
    const { store, userStore, pair } = await seedPair();
    const first = await handleRefreshRequest(
      {
        bodyText: JSON.stringify({ refreshToken: pair.refreshToken }),
        now: NOW,
      },
      store,
    );
    const firstBody = first.status === 200 ? first.body : null;
    await handleRefreshRequest(
      {
        bodyText: JSON.stringify({ refreshToken: pair.refreshToken }),
        now: NOW,
      },
      store,
    );
    const auth = await requireAuth(
      {
        authorizationHeader: bearer(firstBody?.token ?? ""),
        now: NOW,
        authRequired: true,
      },
      store,
      userStore,
    );

    assert.equal(isRequireAuthOk(auth), false);
  });

  it("should reject the rotated access token after replay revokes the family", async () => {
    const { store, pair } = await seedPair();
    const first = await handleRefreshRequest(
      {
        bodyText: JSON.stringify({ refreshToken: pair.refreshToken }),
        now: NOW,
      },
      store,
    );
    const firstBody = first.status === 200 ? first.body : null;
    await handleRefreshRequest(
      {
        bodyText: JSON.stringify({ refreshToken: pair.refreshToken }),
        now: NOW,
      },
      store,
    );
    const verified = await verifyToken(
      {
        authorizationHeader: bearer(firstBody?.token ?? ""),
        now: NOW,
      },
      store,
    );

    assert.equal(verified.ok, false);
  });

  it("should fail when the access token has expired before refresh", async () => {
    const { store, pair } = await seedPair();
    const expiredAccess = await verifyToken(
      {
        authorizationHeader: bearer(pair.accessToken),
        now: AFTER_ACCESS_TTL,
      },
      store,
    );

    assert.equal(expiredAccess.ok, false);
  });

  it("should revoke the refresh family when logout runs with the access token", async () => {
    const { store, userStore, pair } = await seedPair();
    const auth = await requireAuth(
      {
        authorizationHeader: bearer(pair.accessToken),
        now: NOW,
        authRequired: true,
      },
      store,
      userStore,
    );

    if (!isRequireAuthOk(auth) || auth.skipped) {
      throw new Error("expected auth");
    }

    await handleAuthRevokeRequest({ auth, now: NOW }, store);
    const refresh = await handleRefreshRequest(
      {
        bodyText: JSON.stringify({ refreshToken: pair.refreshToken }),
        now: NOW,
      },
      store,
    );

    assert.equal(refresh.status, 401);
  });
});