import assert from "node:assert/strict";
import { afterEach, beforeEach, describe, it } from "node:test";

import { refreshAuthSession } from "../src/auth/refresh/refreshAuthSession";

const originalChrome = globalThis.chrome;

describe("refreshAuthSession", () => {
  beforeEach(() => {
    globalThis.chrome = {
      runtime: { id: "test-extension-id" },
    } as typeof chrome;
  });

  afterEach(() => {
    globalThis.chrome = originalChrome;
  });
  it("should return tokens when the refresh API responds with 200", async () => {
    const result = await refreshAuthSession({
      apiBase: "http://localhost:3000",
      extensionApiKey: "",
      refreshToken: "refresh-1",
      fetchImpl: async () =>
        new Response(
          JSON.stringify({
            token: "access-2",
            refreshToken: "refresh-2",
            accessExpiresAt: "2026-01-01T00:15:00.000Z",
          }),
          { status: 200 },
        ),
    });

    assert.deepEqual(result, {
      ok: true,
      accessToken: "access-2",
      refreshToken: "refresh-2",
      accessExpiresAt: "2026-01-01T00:15:00.000Z",
    });
  });

  it("should return false when the refresh API responds with 401", async () => {
    const result = await refreshAuthSession({
      apiBase: "http://localhost:3000",
      extensionApiKey: "",
      refreshToken: "refresh-1",
      fetchImpl: async () => new Response("{}", { status: 401 }),
    });

    assert.deepEqual(result, { ok: false });
  });
});