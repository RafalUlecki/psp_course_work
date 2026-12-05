import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { FORBIDDEN_ERROR } from "../../platform/auth/errors";
import { handleWatchlistRequest } from "./handleWatchlistRequest";
import {
  USER_A_ADMIN,
  USER_A_MEMBER,
  USER_A_MEMBER_PLAYER_ID,
  USER_A_PLAYER_ID,
  USER_B_ADMIN,
  USER_B_PLAYER_ID,
  listPlayerIds,
  listRequest,
  seededStore,
} from "./handleWatchlistRequest.testFixtures";

describe("handleWatchlistRequest DELETE", () => {
  it("should keep user B items when user A deletes a watchlist player", async () => {
    const store = seededStore();
    await handleWatchlistRequest(
      {
        method: "DELETE",
        headers: new Headers(),
        searchParams: new URLSearchParams({
          playerId: String(USER_A_PLAYER_ID),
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

    assert.deepEqual(listPlayerIds(result), [USER_B_PLAYER_ID]);
  });

  it("should return 403 when user A deletes user B's watchlist item id", async () => {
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

  it("should keep user B's item when user A deletes B's watchlist item id", async () => {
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

    assert.deepEqual(listPlayerIds(result), [USER_B_PLAYER_ID]);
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
        id: 3,
        playerId: USER_A_MEMBER_PLAYER_ID,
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
        id: 1,
        playerId: USER_A_PLAYER_ID,
      },
    });
  });
});