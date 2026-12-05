import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { FORBIDDEN_ERROR } from "../../platform/auth/errors";
import { CLIENT_ID_HEADER, TEST_CLIENT_A_ID, TEST_CLIENT_B_ID } from "../clients/constants";
import { WATCHLIST_ITEM_NOT_FOUND_ERROR } from "./errors";
import { handleWatchlistRequest } from "./handleWatchlistRequest";
import {
  CLIENT_A_PLAYER_ID,
  CLIENT_B_PLAYER_ID,
  MEMBER_A_PLAYER_ID,
  USER_A_ADMIN,
  USER_A_MEMBER,
  USER_B_ADMIN,
  errorMessage,
  listPlayerIds,
  listRequest,
  seededStore,
} from "./handleWatchlistRequest.testFixtures";

describe("handleWatchlistRequest GET", () => {
  it("should return only client A admin player ids when listing with that token", async () => {
    const result = await listRequest(USER_A_ADMIN, seededStore());

    assert.deepEqual(listPlayerIds(result), [CLIENT_A_PLAYER_ID]);
  });

  it("should return only client B admin player ids when listing with that token", async () => {
    const result = await listRequest(USER_B_ADMIN, seededStore());

    assert.deepEqual(listPlayerIds(result), [CLIENT_B_PLAYER_ID]);
  });

  it("should ignore X-Client-Id when a token is present", async () => {
    const result = await listRequest(USER_A_ADMIN, seededStore(), {
      [CLIENT_ID_HEADER]: TEST_CLIENT_B_ID,
    });

    assert.deepEqual(listPlayerIds(result), [CLIENT_A_PLAYER_ID]);
  });

  it("should return only client B admin player ids when listing with B's token and X-Client-Id A", async () => {
    const result = await listRequest(USER_B_ADMIN, seededStore(), {
      [CLIENT_ID_HEADER]: TEST_CLIENT_A_ID,
    });

    assert.deepEqual(listPlayerIds(result), [CLIENT_B_PLAYER_ID]);
  });

  it("should return A's player ids when X-Client-Id is blank", async () => {
    const result = await listRequest(USER_A_ADMIN, seededStore(), {
      [CLIENT_ID_HEADER]: "   ",
    });

    assert.deepEqual(listPlayerIds(result), [CLIENT_A_PLAYER_ID]);
  });

  it("should return 403 when client A reads client B's watchlist item id", async () => {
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

  it("should keep client B's item when client A reads B's watchlist item id", async () => {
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

    assert.deepEqual(listPlayerIds(result), [CLIENT_B_PLAYER_ID]);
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
        clientId: TEST_CLIENT_A_ID,
        id: 3,
        playerId: MEMBER_A_PLAYER_ID,
      },
    });
  });
});