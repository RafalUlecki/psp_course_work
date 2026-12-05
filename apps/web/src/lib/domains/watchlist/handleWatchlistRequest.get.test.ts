import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { FORBIDDEN_ERROR } from "../../platform/auth/errors";
import { WATCHLIST_ITEM_NOT_FOUND_ERROR } from "./errors";
import { handleWatchlistRequest } from "./handleWatchlistRequest";
import {
  USER_A_MEMBER,
  USER_A_MEMBER_PLAYER_ID,
  USER_A_ADMIN,
  USER_A_PLAYER_ID,
  USER_B_ADMIN,
  USER_B_PLAYER_ID,
  errorMessage,
  listPlayerIds,
  listRequest,
  seededStore,
} from "./handleWatchlistRequest.testFixtures";

describe("handleWatchlistRequest GET", () => {
  it("should return only user A admin player ids when listing with that token", async () => {
    const result = await listRequest(USER_A_ADMIN, seededStore());

    assert.deepEqual(listPlayerIds(result), [USER_A_PLAYER_ID]);
  });

  it("should return only user B admin player ids when listing with that token", async () => {
    const result = await listRequest(USER_B_ADMIN, seededStore());

    assert.deepEqual(listPlayerIds(result), [USER_B_PLAYER_ID]);
  });

  it("should return 403 when user A reads user B's watchlist item id", async () => {
    const result = await handleWatchlistRequest(
      {
        method: "GET",
        headers: new Headers(),
        searchParams: new URLSearchParams({ id: "2" }),
        bodyText: "",
        auth: USER_A_ADMIN,
      },
      seededStore(),
    );

    assert.deepEqual(result, {
      status: 403,
      body: { error: FORBIDDEN_ERROR },
    });
  });

  it("should keep user B's item when user A reads B's watchlist item id", async () => {
    const store = seededStore();
    await handleWatchlistRequest(
      {
        method: "GET",
        headers: new Headers(),
        searchParams: new URLSearchParams({ id: "2" }),
        bodyText: "",
        auth: USER_A_ADMIN,
      },
      store,
    );
    const result = await listRequest(USER_B_ADMIN, store);

    assert.deepEqual(listPlayerIds(result), [USER_B_PLAYER_ID]);
  });

  it("should return 404 when the watchlist item id does not exist", async () => {
    const result = await handleWatchlistRequest(
      {
        method: "GET",
        headers: new Headers(),
        searchParams: new URLSearchParams({ id: "99" }),
        bodyText: "",
        auth: USER_A_ADMIN,
      },
      seededStore(),
    );

    assert.equal(errorMessage(result), WATCHLIST_ITEM_NOT_FOUND_ERROR);
  });

  it("should return the item when a member reads their own watchlist item id", async () => {
    const result = await handleWatchlistRequest(
      {
        method: "GET",
        headers: new Headers(),
        searchParams: new URLSearchParams({ id: "3" }),
        bodyText: "",
        auth: USER_A_MEMBER,
      },
      seededStore(),
    );

    assert.deepEqual(result, {
      status: 200,
      body: {
        userId: USER_A_MEMBER.userId,
        id: 3,
        playerId: USER_A_MEMBER_PLAYER_ID,
      },
    });
  });
});