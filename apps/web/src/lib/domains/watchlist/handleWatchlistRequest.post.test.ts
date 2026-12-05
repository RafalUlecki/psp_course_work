import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { MISSING_PLAYER_ID_ERROR, PLAYER_NOT_FOUND_ERROR } from "./errors";
import { handleWatchlistRequest } from "./handleWatchlistRequest";
import {
  SHARED_PLAYER_ID,
  USER_A_ADMIN,
  USER_A_MEMBER,
  USER_A_MEMBER_PLAYER_ID,
  USER_B_ADMIN,
  USER_B_PLAYER_ID,
  errorMessage,
  listPlayerIds,
  listRequest,
  seededStore,
} from "./handleWatchlistRequest.testFixtures";

describe("handleWatchlistRequest POST", () => {
  it("should create a watchlist row for the session user when posting a player id", async () => {
    const result = await handleWatchlistRequest(
      {
        method: "POST",
        headers: new Headers(),
        searchParams: new URLSearchParams(),
        bodyText: JSON.stringify({ playerId: SHARED_PLAYER_ID }),
        auth: USER_A_ADMIN,
      },
      seededStore(),
    );

    assert.deepEqual(result, {
      status: 201,
      body: {
        userId: USER_A_ADMIN.userId,
        playerId: SHARED_PLAYER_ID,
        id: 4,
      },
    });
  });

  it("should keep user B player ids when user A adds a player", async () => {
    const store = seededStore();
    await handleWatchlistRequest(
      {
        method: "POST",
        headers: new Headers(),
        searchParams: new URLSearchParams(),
        bodyText: JSON.stringify({ playerId: SHARED_PLAYER_ID }),
        auth: USER_A_ADMIN,
      },
      store,
    );
    const result = await handleWatchlistRequest(
      {
        method: "GET",
        headers: new Headers(),
        searchParams: new URLSearchParams(),
        bodyText: "",
        auth: USER_B_ADMIN,
      },
      store,
    );

    assert.deepEqual(listPlayerIds(result), [USER_B_PLAYER_ID]);
  });

  it("should return 400 when POST has no playerId", async () => {
    const result = await handleWatchlistRequest(
      {
        method: "POST",
        headers: new Headers(),
        searchParams: new URLSearchParams(),
        bodyText: "{}",
        auth: USER_A_ADMIN,
      },
      seededStore(),
    );

    assert.equal(errorMessage(result), MISSING_PLAYER_ID_ERROR);
  });

  it("should return a player-not-found error when POST playerId is unknown", async () => {
    const result = await handleWatchlistRequest(
      {
        method: "POST",
        headers: new Headers(),
        searchParams: new URLSearchParams(),
        bodyText: JSON.stringify({ playerId: 1 }),
        auth: USER_A_ADMIN,
      },
      seededStore(),
    );

    assert.equal(errorMessage(result), PLAYER_NOT_FOUND_ERROR);
  });

  it("should create a watchlist row when a member posts a player id", async () => {
    const result = await handleWatchlistRequest(
      {
        method: "POST",
        headers: new Headers(),
        searchParams: new URLSearchParams(),
        bodyText: JSON.stringify({ playerId: SHARED_PLAYER_ID }),
        auth: USER_A_MEMBER,
      },
      seededStore(),
    );

    assert.deepEqual(result, {
      status: 201,
      body: {
        userId: USER_A_MEMBER.userId,
        playerId: SHARED_PLAYER_ID,
        id: 4,
      },
    });
  });

  it("should include the player on the member list when a member posts", async () => {
    const store = seededStore();
    await handleWatchlistRequest(
      {
        method: "POST",
        headers: new Headers(),
        searchParams: new URLSearchParams(),
        bodyText: JSON.stringify({ playerId: SHARED_PLAYER_ID }),
        auth: USER_A_MEMBER,
      },
      store,
    );
    const result = await listRequest(USER_A_MEMBER, store);

    assert.deepEqual(listPlayerIds(result), [
      USER_A_MEMBER_PLAYER_ID,
      SHARED_PLAYER_ID,
    ]);
  });
});