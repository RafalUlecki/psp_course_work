import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { FORBIDDEN_ERROR } from "../../platform/auth/errors";
import { TEST_CLIENT_A_ID } from "../clients/constants";
import { handleWatchlistRequest } from "./handleWatchlistRequest";
import {
  CLIENT_A_PLAYER_ID,
  CLIENT_B_PLAYER_ID,
  MEMBER_A_PLAYER_ID,
  USER_A_ADMIN,
  USER_A_MEMBER,
  USER_B_ADMIN,
  listPlayerIds,
  listRequest,
  seededStore,
} from "./handleWatchlistRequest.testFixtures";

describe("handleWatchlistRequest DELETE", () => {
  it("should keep client B items when client A deletes a watchlist player", async () => {
    const store = seededStore();
    await handleWatchlistRequest(
      {
        method: "DELETE",
        headers: new Headers(),
        searchParams: new URLSearchParams({
          playerId: String(CLIENT_A_PLAYER_ID),
        }),
        bodyText: "",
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

  it("should return 403 when client A deletes client B's watchlist item id", async () => {
    const result = await handleWatchlistRequest(
      {
        method: "DELETE",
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

  it("should keep client B's item when client A deletes B's watchlist item id", async () => {
    const store = seededStore();
    await handleWatchlistRequest(
      {
        method: "DELETE",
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

  it("should delete the item when a member deletes their own watchlist item id", async () => {
    const result = await handleWatchlistRequest(
      {
        method: "DELETE",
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

  it("should omit the item from the member list after the member deletes it", async () => {
    const store = seededStore();
    await handleWatchlistRequest(
      {
        method: "DELETE",
        headers: new Headers(),
        searchParams: new URLSearchParams({ id: "3" }),
        bodyText: "",
        auth: USER_A_MEMBER,
      },
      store,
    );
    const result = await listRequest(USER_A_MEMBER, store);

    assert.deepEqual(listPlayerIds(result), []);
  });

  it("should delete the item when an admin deletes their own watchlist item id", async () => {
    const result = await handleWatchlistRequest(
      {
        method: "DELETE",
        headers: new Headers(),
        searchParams: new URLSearchParams({ id: "1" }),
        bodyText: "",
        auth: USER_A_ADMIN,
      },
      seededStore(),
    );

    assert.deepEqual(result, {
      status: 200,
      body: {
        userId: USER_A_ADMIN.userId,
        clientId: TEST_CLIENT_A_ID,
        id: 1,
        playerId: CLIENT_A_PLAYER_ID,
      },
    });
  });
});