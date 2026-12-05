import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { FORBIDDEN_ERROR } from "../../platform/auth/errors";
import { handleWatchlistRequest } from "./handleWatchlistRequest";
import {
  CLIENT_A_PLAYER_ID,
  MEMBER_A_PLAYER_ID,
  SHARED_PLAYER_ID,
  USER_A_ADMIN,
  USER_A_MEMBER,
  listPlayerIds,
  listRequest,
  seededStore,
} from "./handleWatchlistRequest.testFixtures";

describe("watchlist same-client user isolation", () => {
  it("should omit A1 items when A2 lists in the same client", async () => {
    const result = await listRequest(USER_A_MEMBER, seededStore());

    assert.deepEqual(listPlayerIds(result), [MEMBER_A_PLAYER_ID]);
  });

  it("should return 403 when A2 reads A1's watchlist item id", async () => {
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

  it("should return 403 when A2 deletes A1's watchlist item id", async () => {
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

  it("should keep A1's items when A2 deletes A1's watchlist item id", async () => {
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

    assert.deepEqual(listPlayerIds(result), [CLIENT_A_PLAYER_ID]);
  });

  it("should omit A1's added player from A2's list", async () => {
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

    assert.deepEqual(listPlayerIds(result), [MEMBER_A_PLAYER_ID]);
  });

  it("should let both users in the same client add the same player independently", async () => {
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
        admin: [CLIENT_A_PLAYER_ID, SHARED_PLAYER_ID],
        member: [MEMBER_A_PLAYER_ID, SHARED_PLAYER_ID],
      },
    );
  });
});