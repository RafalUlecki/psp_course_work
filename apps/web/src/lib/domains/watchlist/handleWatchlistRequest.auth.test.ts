import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { UNAUTHORIZED_ERROR } from "../../platform/auth/errors";
import { handleWatchlistRequest } from "./handleWatchlistRequest";
import { seededStore, skippedAuth } from "./handleWatchlistRequest.testFixtures";

describe("handleWatchlistRequest auth", () => {
  it("should return 401 when auth is skipped", async () => {
    const result = await handleWatchlistRequest(
      {
        method: "GET",
        headers: new Headers(),
        searchParams: new URLSearchParams(),
        bodyText: "",
        auth: skippedAuth,
      },
      seededStore(),
    );

    assert.deepEqual(result, {
      status: 401,
      body: { error: UNAUTHORIZED_ERROR },
    });
  });
});