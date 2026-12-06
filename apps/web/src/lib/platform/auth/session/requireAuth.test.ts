import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { describe, it } from "node:test";

import { OPTIONS as loginOptions } from "../../../../../app/api/auth/login/route";
import { OPTIONS as revokeOptions } from "../../../../../app/api/auth/revoke/route";
import { OPTIONS as hitRateOptions } from "../../../../../app/api/hit-rate/route";
import { OPTIONS as watchlistOptions } from "../../../../../app/api/watchlist/route";
import { MS_PER_DAY } from "../constants";
import { createToken } from "../token/createToken";
import { UNAUTHORIZED_ERROR } from "../errors";
import { handleAuthRevokeRequest } from "../handlers/handleAuthRevokeRequest";
import { createMemoryAuthTokenStore } from "../stores/memoryAuthTokenStore";
import { createMemoryUserStore } from "../stores/memoryUserStore";
import { hashPassword } from "../env/passwordHash";
import { LOGIN_API_PATH } from "hoverate/shared/api/paths";

import { addPublicApiRoute } from "../routes/publicApiRoutes";
import { isRequireAuthOk, requireAuth } from "./requireAuth";
import type { RequireAuthAuthenticated } from "./types/requireAuth";
import type { UserRole } from "hoverate/shared/auth/userRole";
import type { UserStore } from "../stores/types/userStore";

const CREATED_AT = new Date("2026-01-01T00:00:00.000Z");
const AFTER_DAY_14 = new Date(CREATED_AT.getTime() + 14 * MS_PER_DAY + 1);
const PRIVATE_PATH = "/api/hit-rate";
const TEST_PUBLIC_PATH = "/api/test-public";

const bearer = (rawToken: string): string => `Bearer ${rawToken}`;

const unauthorized = {
  status: 401 as const,
  body: { error: UNAUTHORIZED_ERROR },
};

interface SeedAuthProps {
  role?: UserRole;
  email?: string;
}

const seedAuth = async (props: SeedAuthProps = {}) => {
  const { role = "admin", email = "user@test.local" } = props;
  const tokenStore = createMemoryAuthTokenStore();
  const userStore = createMemoryUserStore();
  const user = await userStore.insert({
    id: randomUUID(),
    email,
    passwordHash: await hashPassword({ password: "password" }),
    role,
  });
  const rawToken = await createToken(
    {
      userId: user.id,
      now: CREATED_AT,
      ttlDays: 14,
    },
    tokenStore,
  );
  return { tokenStore, userStore, user, rawToken };
};

const requirePrivate = (props: {
  authorizationHeader: string | null;
  now?: Date;
  authRequired?: boolean;
  tokenStore: ReturnType<typeof createMemoryAuthTokenStore>;
  userStore: UserStore;
  method?: string;
  pathname?: string;
}) => {
  const {
    authorizationHeader,
    now = CREATED_AT,
    authRequired = true,
    tokenStore,
    userStore,
    method = "GET",
    pathname = PRIVATE_PATH,
  } = props;
  return requireAuth(
    {
      authorizationHeader,
      now,
      authRequired,
      method,
      pathname,
    },
    tokenStore,
    userStore,
  );
};

const authenticatedFrom = async (): Promise<{
  tokenStore: ReturnType<typeof createMemoryAuthTokenStore>;
  userStore: UserStore;
  rawToken: string;
  auth: RequireAuthAuthenticated;
}> => {
  const seeded = await seedAuth();
  const auth = await requirePrivate({
    authorizationHeader: bearer(seeded.rawToken),
    tokenStore: seeded.tokenStore,
    userStore: seeded.userStore,
  });
  if (!isRequireAuthOk(auth) || auth.skipped) {
    throw new Error("expected a valid token");
  }
  return {
    tokenStore: seeded.tokenStore,
    userStore: seeded.userStore,
    rawToken: seeded.rawToken,
    auth,
  };
};

describe("requireAuth", () => {
  it("should return 401 when a private route has no token", async () => {
    const result = await requirePrivate({
      authorizationHeader: null,
      tokenStore: createMemoryAuthTokenStore(),
      userStore: createMemoryUserStore(),
    });

    assert.deepEqual(result, unauthorized);
  });

  it("should skip the check when the path is in a test-only public allowlist", async () => {
    const publicRoutes = addPublicApiRoute({ pathname: TEST_PUBLIC_PATH });
    const result = await requireAuth(
      {
        authorizationHeader: null,
        now: CREATED_AT,
        authRequired: true,
        method: "GET",
        pathname: TEST_PUBLIC_PATH,
        publicRoutes,
      },
      createMemoryAuthTokenStore(),
      createMemoryUserStore(),
    );

    assert.deepEqual(result, { ok: true, skipped: true });
  });

  it("should skip the check when the path is the login route", async () => {
    const result = await requireAuth(
      {
        authorizationHeader: null,
        now: CREATED_AT,
        authRequired: true,
        method: "POST",
        pathname: LOGIN_API_PATH,
      },
      createMemoryAuthTokenStore(),
      createMemoryUserStore(),
    );

    assert.deepEqual(result, { ok: true, skipped: true });
  });

  it("should return 401 when the token is revoked", async () => {
    const { tokenStore, userStore, rawToken, auth } = await authenticatedFrom();
    await handleAuthRevokeRequest({ auth, now: CREATED_AT }, tokenStore);
    const result = await requirePrivate({
      authorizationHeader: bearer(rawToken),
      tokenStore,
      userStore,
    });

    assert.deepEqual(result, unauthorized);
  });

  it("should skip the check when the method is OPTIONS", async () => {
    const result = await requirePrivate({
      authorizationHeader: null,
      method: "OPTIONS",
      tokenStore: createMemoryAuthTokenStore(),
      userStore: createMemoryUserStore(),
    });

    assert.deepEqual(result, { ok: true, skipped: true });
  });

  it("should skip the check when auth is not required", async () => {
    const result = await requirePrivate({
      authorizationHeader: null,
      authRequired: false,
      tokenStore: createMemoryAuthTokenStore(),
      userStore: createMemoryUserStore(),
    });

    assert.deepEqual(result, { ok: true, skipped: true });
  });

  it("should return the session user and role when a private route has a valid token", async () => {
    const seeded = await seedAuth({ role: "member" });
    const result = await requirePrivate({
      authorizationHeader: bearer(seeded.rawToken),
      tokenStore: seeded.tokenStore,
      userStore: seeded.userStore,
    });

    assert.deepEqual(
      isRequireAuthOk(result) && !result.skipped
        ? {
            userId: result.userId,
            role: result.role,
          }
        : null,
      {
        userId: seeded.user.id,
        role: "member",
      },
    );
  });

  it("should return 401 when the token user no longer exists", async () => {
    const tokenStore = createMemoryAuthTokenStore();
    const rawToken = await createToken(
      {
        userId: randomUUID(),
        now: CREATED_AT,
        ttlDays: 14,
      },
      tokenStore,
    );
    const result = await requirePrivate({
      authorizationHeader: bearer(rawToken),
      tokenStore,
      userStore: createMemoryUserStore(),
    });

    assert.deepEqual(result, unauthorized);
  });

  it("should return 401 when now is after day 14", async () => {
    const seeded = await seedAuth();
    const result = await requirePrivate({
      authorizationHeader: bearer(seeded.rawToken),
      now: AFTER_DAY_14,
      tokenStore: seeded.tokenStore,
      userStore: seeded.userStore,
    });

    assert.deepEqual(result, unauthorized);
  });
});

const optionsRequest = new Request("http://localhost/api/options", {
  method: "OPTIONS",
});

describe("API OPTIONS handlers", () => {
  it("should return 204 from hit-rate OPTIONS without a token", async () => {
    const response = await hitRateOptions();

    assert.equal(response.status, 204);
  });

  it("should return 204 from watchlist OPTIONS without a token", async () => {
    const response = await watchlistOptions(optionsRequest);

    assert.equal(response.status, 204);
  });

  it("should return 204 from revoke OPTIONS without a token", async () => {
    const response = await revokeOptions(optionsRequest);

    assert.equal(response.status, 204);
  });

  it("should return 204 from login OPTIONS without a token", async () => {
    const response = await loginOptions();

    assert.equal(response.status, 204);
  });

});
