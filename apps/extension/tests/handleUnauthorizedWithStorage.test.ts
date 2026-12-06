import assert from "node:assert/strict";
import { afterEach, beforeEach, describe, it } from "node:test";

import {
  markAuthSessionExpired,
  readAuthSessionExpired,
  readAuthToken,
  writeAuthToken,
} from "../src/auth/storage/authTokenStorage";
import { handleUnauthorizedResponse } from "../src/auth/http/resolveApiUnauthorized";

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

describe("handleUnauthorizedResponse with storage", () => {
  beforeEach(() => {
    const local = createMemoryLocalStorage();
    globalThis.chrome = {
      storage: { local },
    } as typeof chrome;
  });

  afterEach(() => {
    globalThis.chrome = originalChrome;
  });

  it("should clear the token and set session expired on 401 when a token was stored", async () => {
    await writeAuthToken("expired-token");

    await handleUnauthorizedResponse({
      hadToken: true,
      onMarkSessionExpired: markAuthSessionExpired,
    });

    assert.equal(await readAuthToken(), null);
    assert.equal(await readAuthSessionExpired(), true);
  });
});