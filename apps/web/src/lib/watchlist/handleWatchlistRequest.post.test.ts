import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { CLIENT_ID_HEADER, TEST_CLIENT_A_ID, TEST_CLIENT_B_ID } from "../clients/constants";
import { MISSING_PLAYER_ID_ERROR, PLAYER_NOT_FOUND_ERROR } from "./errors";
import { handleWatchlistRequest } from "./handleWatchlistRequest";
import {
  CLIENT_B_PLAYER_ID,
  MEMBER_A_PLAYER_ID,
  SHARED_PLAYER_ID,
  USER_A_ADMIN,
  USER_A_MEMBER,
  USER_B_ADMIN,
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
        clientId: TEST_CLIENT_A_ID,
        playerId: SHARED_PLAYER_ID,
        id: 4,
      },
    });
  });

  it("should create a watchlist row for the session user when posting with X-Client-Id for another client", async () => {
    const result = await handleWatchlistRequest(
      {
        method: "POST",
        headers: new Headers({ [CLIENT_ID_HEADER]: TEST_CLIENT_B_ID }),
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
        clientId: TEST_CLIENT_A_ID,
        playerId: SHARED_PLAYER_ID,
        id: 4,
      },
    });
  });

  it("should keep client B player ids when client A adds a player", async () => {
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

    assert.deepEqual(listPlayerIds(result), [CLIENT_B_PLAYER_ID]);
  });

  it("should omit the posted player from client B when A posts with X-Client-Id B", async () => {
    const store = seededStore();
    await handleWatchlistRequest(
      {
        method: "POST",
        headers: new Headers({ [CLIENT_ID_HEADER]: TEST_CLIENT_B_ID }),
        searchParams: new URLSearchParams(),
        bodyText: JSON.stringify({ playerId: SHARED_PLAYER_ID }),
        auth: USER_A_ADMIN,
      },
      store,
    );
    const result = await listRequest(USER_B_ADMIN, store);

    assert.deepEqual(listPlayerIds(result), [CLIENT_B_PLAYER_ID]);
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
        clientId: TEST_CLIENT_A_ID,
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
      MEMBER_A_PLAYER_ID,
      SHARED_PLAYER_ID,
    ]);
  });
});