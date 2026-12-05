import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { UNAUTHORIZED_ERROR } from "../../platform/auth/errors";
import { CLIENT_ID_HEADER, TEST_CLIENT_A_ID } from "../clients/constants";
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

  it("should return 401 when auth is skipped even with X-Client-Id", async () => {
    const result = await handleWatchlistRequest(
      {
        method: "GET",
        headers: new Headers({ [CLIENT_ID_HEADER]: TEST_CLIENT_A_ID }),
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