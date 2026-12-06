import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { AUTH_SIGN_IN_PATH } from "../constants";
import { signInAfterUnauthorized } from "./signInAfterUnauthorized";
import type { AuthTokenStorage } from "../storage/types/authTokenStorage";

const memoryTokenStorage = (initial: string | null): AuthTokenStorage => {
  let token = initial;

  return {
    readToken: () => token,
    writeToken: (value: string): void => {
      token = value;
    },
    clearToken: (): void => {
      token = null;
    },
  };
};

describe("signInAfterUnauthorized", () => {
  it("should clear the stored token when building the sign-in path", () => {
    const storage = memoryTokenStorage("stale-token");

    const path = signInAfterUnauthorized({
      returnPath: "/watchlist",
      tokenStorage: storage,
    });

    assert.equal(storage.readToken(), null);
    assert.equal(path, `${AUTH_SIGN_IN_PATH}?next=%2Fwatchlist`);
  });
});