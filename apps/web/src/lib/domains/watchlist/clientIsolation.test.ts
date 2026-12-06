import assert from "node:assert/strict";
import { describe, it } from "node:test";

import type { RequireAuthAuthenticated } from "../../platform/auth/session/types/requireAuth";
import { handleWatchlistRequest } from "./handleWatchlistRequest";
import type { WatchlistHttpResult } from "./types/api";
import type { WatchlistStore } from "./types/watchlistStore";
import {
  USER_A_ADMIN,
  USER_A_MEMBER_PLAYER_ID,
  USER_A_PLAYER_ID,
  USER_B_ADMIN,
  SHARED_PLAYER_ID,
  createMemoryStore,
} from "./handleWatchlistRequest.testFixtures";

const USER_A_PLAYER_IDS = [
  USER_A_PLAYER_ID,
  SHARED_PLAYER_ID,
  USER_A_MEMBER_PLAYER_ID,
];

interface WatchlistListSnapshot {
  status: number;
  userId: string | null;
  playerIds: number[] | null;
}

interface CallWatchlistProps {
  method: string;
  auth: RequireAuthAuthenticated;
  playerId?: number;
  store: WatchlistStore;
}

const isolationStore = (): WatchlistStore =>
  createMemoryStore({
    items: [],
    players: USER_A_PLAYER_IDS,
  });

const callWatchlist = (
  props: CallWatchlistProps,
): Promise<WatchlistHttpResult> => {
  const { method, auth, playerId, store } = props;
  const searchParams = new URLSearchParams();
  const isDelete = method === "DELETE" && playerId !== undefined;
  if (isDelete) {
    searchParams.set("playerId", String(playerId));
  }

  const bodyText =
    method === "POST" && playerId !== undefined
      ? JSON.stringify({ playerId })
      : "";

  return handleWatchlistRequest(
    {
      method,
      headers: new Headers(),
      searchParams,
      bodyText,
      auth,
    },
    store,
  );
};

const starPlayersAsA = async (store: WatchlistStore): Promise<void> => {
  for (const playerId of USER_A_PLAYER_IDS) {
    await callWatchlist({
      method: "POST",
      auth: USER_A_ADMIN,
      playerId,
      store,
    });
  }
};

const storeWithUserAStarred = async (): Promise<WatchlistStore> => {
  const store = isolationStore();
  await starPlayersAsA(store);
  return store;
};

const deleteAPlayersAsB = (
  store: WatchlistStore,
): Promise<WatchlistHttpResult[]> =>
  Promise.all(
    USER_A_PLAYER_IDS.map((playerId) =>
      callWatchlist({
        method: "DELETE",
        auth: USER_B_ADMIN,
        playerId,
        store,
      }),
    ),
  );

const listSnapshot = (result: WatchlistHttpResult): WatchlistListSnapshot => {
  if (result.status !== 200 || !("items" in result.body)) {
    return { status: result.status, userId: null, playerIds: null };
  }

  return {
    status: result.status,
    userId: result.body.userId,
    playerIds: result.body.items.map((item) => item.playerId),
  };
};

const aPlayerIdsIn = (playerIds: number[] | null): number[] =>
  (playerIds ?? []).filter((playerId) => USER_A_PLAYER_IDS.includes(playerId));

describe("watchlist user isolation", () => {
  it("should return exactly user A's items when user A lists after starring players", async () => {
    const store = await storeWithUserAStarred();
    const result = await callWatchlist({
      method: "GET",
      auth: USER_A_ADMIN,
      store,
    });

    assert.deepEqual(listSnapshot(result), {
      status: 200,
      userId: USER_A_ADMIN.userId,
      playerIds: USER_A_PLAYER_IDS,
    });
  });

  it("should return an empty watchlist when user B lists after user A stars players", async () => {
    const store = await storeWithUserAStarred();
    const result = await callWatchlist({
      method: "GET",
      auth: USER_B_ADMIN,
      store,
    });
    const snapshot = listSnapshot(result);

    assert.deepEqual(
      {
        status: snapshot.status,
        userId: snapshot.userId,
        playerIds: snapshot.playerIds,
        leakedAIds: aPlayerIdsIn(snapshot.playerIds),
      },
      {
        status: 200,
        userId: USER_B_ADMIN.userId,
        playerIds: [],
        leakedAIds: [],
      },
    );
  });

  it("should keep user A's items when user B deletes user A's players", async () => {
    const store = await storeWithUserAStarred();
    await deleteAPlayersAsB(store);
    const result = await callWatchlist({
      method: "GET",
      auth: USER_A_ADMIN,
      store,
    });

    assert.deepEqual(listSnapshot(result), {
      status: 200,
      userId: USER_A_ADMIN.userId,
      playerIds: USER_A_PLAYER_IDS,
    });
  });

  it("should omit user A's payload when user B deletes user A's players", async () => {
    const store = await storeWithUserAStarred();
    const deleteResults = await deleteAPlayersAsB(store);
    const listResult = await callWatchlist({
      method: "GET",
      auth: USER_B_ADMIN,
      store,
    });
    const list = listSnapshot(listResult);

    assert.deepEqual(
      {
        list,
        leakedAIds: aPlayerIdsIn(list.playerIds),
        deleteUserIds: deleteResults.map((result) =>
          "userId" in result.body ? result.body.userId : null,
        ),
        deleteHasItems: deleteResults.some((result) => "items" in result.body),
      },
      {
        list: {
          status: 200,
          userId: USER_B_ADMIN.userId,
          playerIds: [],
        },
        leakedAIds: [],
        deleteUserIds: USER_A_PLAYER_IDS.map(() => USER_B_ADMIN.userId),
        deleteHasItems: false,
      },
    );
  });

  it("should keep user A's items when user B posts one of user A's players", async () => {
    const store = await storeWithUserAStarred();
    await callWatchlist({
      method: "POST",
      auth: USER_B_ADMIN,
      playerId: USER_A_PLAYER_ID,
      store,
    });
    const result = await callWatchlist({
      method: "GET",
      auth: USER_A_ADMIN,
      store,
    });

    assert.deepEqual(listSnapshot(result), {
      status: 200,
      userId: USER_A_ADMIN.userId,
      playerIds: USER_A_PLAYER_IDS,
    });
  });

  it("should not return user A's watchlist when user B posts one of user A's players", async () => {
    const store = await storeWithUserAStarred();
    await callWatchlist({
      method: "POST",
      auth: USER_B_ADMIN,
      playerId: USER_A_PLAYER_ID,
      store,
    });
    const result = await callWatchlist({
      method: "GET",
      auth: USER_B_ADMIN,
      store,
    });
    assert.deepEqual(listSnapshot(result), {
      status: 200,
      userId: USER_B_ADMIN.userId,
      playerIds: [USER_A_PLAYER_ID],
    });
  });
});