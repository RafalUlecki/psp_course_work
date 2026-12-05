import type { RequireAuthAuthenticated } from "../../platform/auth/types/requireAuth";
import type { RequireAuthSkipped } from "../../platform/auth/types/requireAuth";
import type { UserRole } from "hoverate/shared/auth/userRole";
import {
  TEST_CLIENT_A_ID,
  TEST_CLIENT_A_NAME,
  TEST_CLIENT_B_ID,
  TEST_CLIENT_B_NAME,
} from "../clients/constants";
import { handleWatchlistRequest } from "./handleWatchlistRequest";
import type { WatchlistHttpResult } from "./types/api";
import type {
  WatchlistItemRecord,
  WatchlistOwner,
  WatchlistStore,
} from "./types/watchlistStore";

export const CLIENT_A_PLAYER_ID = 203999;
export const CLIENT_B_PLAYER_ID = 1629029;
export const SHARED_PLAYER_ID = 1630559;
export const MEMBER_A_PLAYER_ID = 1628369;

interface MemoryStoreState {
  items: WatchlistItemRecord[];
}

export const authFor = (
  clientId: string,
  role: UserRole = "admin",
): RequireAuthAuthenticated => ({
  ok: true,
  skipped: false,
  userId: `user-${clientId}-${role}`,
  clientId,
  role,
  tokenHash: `hash-${clientId}-${role}`,
});

export const skippedAuth: RequireAuthSkipped = { ok: true, skipped: true };

export const USER_A_ADMIN = authFor(TEST_CLIENT_A_ID, "admin");
export const USER_A_MEMBER = authFor(TEST_CLIENT_A_ID, "member");
export const USER_B_ADMIN = authFor(TEST_CLIENT_B_ID, "admin");

export const createMemoryStore = (props: {
  items?: WatchlistItemRecord[];
  players?: number[];
}): WatchlistStore => {
  const { items = [], players = [] } = props;
  const state: MemoryStoreState = {
    items: items.map((item) => ({ ...item })),
  };
  const playerIds = new Set(players);
  let nextId =
    state.items.reduce((max, item) => Math.max(max, item.id), 0) + 1;
  const clients = [
    { id: TEST_CLIENT_A_ID, name: TEST_CLIENT_A_NAME },
    { id: TEST_CLIENT_B_ID, name: TEST_CLIENT_B_NAME },
  ];
  const belongsToOwner = (
    item: WatchlistItemRecord,
    owner: WatchlistOwner,
  ): boolean =>
    item.userId === owner.userId && item.clientId === owner.clientId;

  return {
    findClientById: async (clientId) =>
      clients.find((client) => client.id === clientId) ?? null,
    playerExists: async (playerId) => playerIds.has(playerId),
    listByOwner: async (owner) =>
      state.items.filter((item) => belongsToOwner(item, owner)),
    listByClientId: async (clientId) =>
      state.items.filter((item) => item.clientId === clientId),
    countPlayersByClientId: async (clientId) => {
      const counts = new Map<number, number>();
      for (const item of state.items) {
        if (item.clientId !== clientId) {
          continue;
        }
        counts.set(item.playerId, (counts.get(item.playerId) ?? 0) + 1);
      }
      return [...counts.entries()].map(([playerId, count]) => ({
        playerId,
        count,
      }));
    },
    findItem: async (owner, playerId) =>
      state.items.find(
        (item) => belongsToOwner(item, owner) && item.playerId === playerId,
      ) ?? null,
    findItemById: async (id) =>
      state.items.find((item) => item.id === id) ?? null,
    createItem: async (owner, playerId) => {
      const item = {
        id: nextId,
        userId: owner.userId,
        clientId: owner.clientId,
        playerId,
      };
      nextId += 1;
      state.items.push(item);
      return item;
    },
    deleteItem: async (owner, playerId) => {
      const index = state.items.findIndex(
        (item) => belongsToOwner(item, owner) && item.playerId === playerId,
      );
      if (index === -1) {
        return false;
      }
      state.items.splice(index, 1);
      return true;
    },
    deleteItemById: async (id, owner) => {
      const index = state.items.findIndex(
        (item) => item.id === id && belongsToOwner(item, owner),
      );
      if (index === -1) {
        return false;
      }
      state.items.splice(index, 1);
      return true;
    },
  };
};

export const seededStore = (): WatchlistStore =>
  createMemoryStore({
    items: [
      {
        id: 1,
        userId: USER_A_ADMIN.userId,
        clientId: TEST_CLIENT_A_ID,
        playerId: CLIENT_A_PLAYER_ID,
      },
      {
        id: 2,
        userId: USER_B_ADMIN.userId,
        clientId: TEST_CLIENT_B_ID,
        playerId: CLIENT_B_PLAYER_ID,
      },
      {
        id: 3,
        userId: USER_A_MEMBER.userId,
        clientId: TEST_CLIENT_A_ID,
        playerId: MEMBER_A_PLAYER_ID,
      },
    ],
    players: [
      CLIENT_A_PLAYER_ID,
      CLIENT_B_PLAYER_ID,
      SHARED_PLAYER_ID,
      MEMBER_A_PLAYER_ID,
    ],
  });

export const listRequest = (
  auth: RequireAuthAuthenticated,
  watchlistStore: WatchlistStore,
  extraHeaders?: Record<string, string>,
): Promise<WatchlistHttpResult> =>
  handleWatchlistRequest(
    {
      method: "GET",
      headers: new Headers(extraHeaders),
      searchParams: new URLSearchParams(),
      bodyText: "",
      auth,
    },
    watchlistStore,
  );

export const listPlayerIds = (result: WatchlistHttpResult): number[] | null => {
  if (result.status !== 200 || !("items" in result.body)) {
    return null;
  }
  return result.body.items.map((item) => item.playerId);
};

export const errorMessage = (result: WatchlistHttpResult): string | null =>
  result.status === 400 ||
  result.status === 401 ||
  result.status === 403 ||
  result.status === 404 ||
  result.status === 405
    ? result.body.error
    : null;