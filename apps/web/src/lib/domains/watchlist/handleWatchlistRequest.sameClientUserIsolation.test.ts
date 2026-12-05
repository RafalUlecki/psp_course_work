import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { FORBIDDEN_ERROR } from "../../platform/auth/errors";
import { handleWatchlistRequest } from "./handleWatchlistRequest";
import {
  SHARED_PLAYER_ID,
  USER_A_ADMIN,
  USER_A_MEMBER,
  USER_A_MEMBER_PLAYER_ID,
  USER_A_PLAYER_ID,
  listPlayerIds,
  listRequest,
  seededStore,
} from "./handleWatchlistRequest.testFixtures";

describe("watchlist user-to-user isolation", () => {
  it("should omit user A admin items when user A member lists", async () => {
    const result = await listRequest(USER_A_MEMBER, seededStore());

    assert.deepEqual(listPlayerIds(result), [USER_A_MEMBER_PLAYER_ID]);
  });

  it("should return 403 when user A member reads user A admin watchlist item id", async () => {
    const result = await handleWatchlistRequest(
      {
        method: "GET",
        headers: new Headers(),
        searchParams: new URLSearchParams({ id: "1" }),
        bodyText: "",
        auth: USER_A_MEMBER,
      },
      seededStore(),
    );

    assert.deepEqual(result, {
      status: 403,
      body: { error: FORBIDDEN_ERROR },
    });
  });

  it("should return 403 when user A member deletes user A admin watchlist item id", async () => {
    const result = await handleWatchlistRequest(
      {
        method: "DELETE",
        headers: new Headers(),
        searchParams: new URLSearchParams({ id: "1" }),
        bodyText: "",
        auth: USER_A_MEMBER,
      },
      seededStore(),
    );

    assert.deepEqual(result, {
      status: 403,
      body: { error: FORBIDDEN_ERROR },
    });
  });

  it("should keep user A admin items when user A member deletes admin watchlist item id", async () => {
    const store = seededStore();
    await handleWatchlistRequest(
      {
        method: "DELETE",
        headers: new Headers(),
        searchParams: new URLSearchParams({ id: "1" }),
        bodyText: "",
        auth: USER_A_MEMBER,
      },
      store,
    );
    const result = await listRequest(USER_A_ADMIN, store);

    assert.deepEqual(listPlayerIds(result), [USER_A_PLAYER_ID]);
  });

  it("should omit user A admin added player from member list", async () => {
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
    const result = await listRequest(USER_A_MEMBER, store);

    assert.deepEqual(listPlayerIds(result), [USER_A_MEMBER_PLAYER_ID]);
  });

  it("should let both users add the same player independently", async () => {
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
    const adminList = await listRequest(USER_A_ADMIN, store);
    const memberList = await listRequest(USER_A_MEMBER, store);

    assert.deepEqual(
      {
        admin: listPlayerIds(adminList),
        member: listPlayerIds(memberList),
      },
      {
        admin: [USER_A_PLAYER_ID, SHARED_PLAYER_ID],
        member: [USER_A_MEMBER_PLAYER_ID, SHARED_PLAYER_ID],
      },
    );
  });
});