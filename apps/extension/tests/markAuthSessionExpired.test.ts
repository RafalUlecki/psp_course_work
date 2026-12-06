import assert from "node:assert/strict";
import { afterEach, beforeEach, describe, it } from "node:test";

import {
  AUTH_SESSION_EXPIRED_STORAGE_KEY,
  AUTH_TOKEN_STORAGE_KEY,
} from "../src/auth/constants";
import {
  markAuthSessionExpired,
  readAuthSessionExpired,
  readAuthToken,
  writeAuthToken,
} from "../src/auth/storage/authTokenStorage";

interface MemoryLocalStorage {
  get: (
    keys: string | string[] | null,
  ) => Promise<Record<string, unknown>>;
  set: (items: Record<string, unknown>) => Promise<void>;
  remove: (keys: string | string[]) => Promise<void>;
}

const createMemoryLocalStorage = (): MemoryLocalStorage => {
  const values = new Map<string, unknown>();

  const normalizeKeys = (keys: string | string[] | null): string[] => {
    if (keys === null) {
      return [...values.keys()];
    }

    if (typeof keys === "string") {
      return [keys];
    }

    return keys;
  };

  return {
    get: async (keys) => {
      const result: Record<string, unknown> = {};
      for (const key of normalizeKeys(keys)) {
        if (values.has(key)) {
          result[key] = values.get(key);
        }
      }
      return result;
    },
    set: async (items) => {
      for (const [key, value] of Object.entries(items)) {
        values.set(key, value);
      }
    },
    remove: async (keys) => {
      for (const key of normalizeKeys(keys)) {
        values.delete(key);
      }
    },
  };
};

const originalChrome = globalThis.chrome;

describe("markAuthSessionExpired", () => {
  beforeEach(() => {
    const local = createMemoryLocalStorage();
  globalThis.chrome = {
      storage: { local },
    } as typeof chrome;
  });

  afterEach(() => {
    globalThis.chrome = originalChrome;
  });

  it("should clear the token when the session is marked expired", async () => {
    await writeAuthToken("signed-in-token");

    await markAuthSessionExpired();

    assert.equal(await readAuthToken(), null);
  });

  it("should set authSessionExpired when the session is marked expired", async () => {
    await writeAuthToken("signed-in-token");

    await markAuthSessionExpired();

    assert.equal(await readAuthSessionExpired(), true);
  });

  it("should clear authSessionExpired when a new token is written", async () => {
    await writeAuthToken("old-token");
    await markAuthSessionExpired();

    await writeAuthToken("fresh-token");

    assert.equal(await readAuthSessionExpired(), false);
    assert.equal(
      (await chrome.storage.local.get(AUTH_TOKEN_STORAGE_KEY))[
        AUTH_TOKEN_STORAGE_KEY
      ],
      "fresh-token",
    );
    assert.equal(
      (await chrome.storage.local.get(AUTH_SESSION_EXPIRED_STORAGE_KEY))[
        AUTH_SESSION_EXPIRED_STORAGE_KEY
      ],
      false,
    );
  });
});