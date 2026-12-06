import type { RequireAuthAuthenticated } from "../../platform/auth/session/types/requireAuth";
import type { RequireAuthSkipped } from "../../platform/auth/session/types/requireAuth";
import type { UserRole } from "hoverate/shared/auth/userRole";
import { handleWatchlistRequest } from "./handleWatchlistRequest";
import type { WatchlistHttpResult } from "./types/api";
import type {
  WatchlistItemRecord,
  WatchlistStore,
} from "./types/watchlistStore";

export const USER_A_PLAYER_ID = 203999;
export const USER_B_PLAYER_ID = 1629029;
export const SHARED_PLAYER_ID = 1630559;
export const USER_A_MEMBER_PLAYER_ID = 1628369;

const USER_A_ID = "user-a";
const USER_B_ID = "user-b";
const USER_A_MEMBER_ID = "user-a-member";

interface MemoryStoreState {
  items: WatchlistItemRecord[];
}

export const authFor = (
  userId: string,
  role: UserRole = "admin",
): RequireAuthAuthenticated => ({
  ok: true,
  skipped: false,
  userId,
  role,
  tokenHash: `hash-${userId}`,
});

export const skippedAuth: RequireAuthSkipped = { ok: true, skipped: true };

export const USER_A_ADMIN = authFor(USER_A_ID, "admin");
export const USER_A_MEMBER = authFor(USER_A_MEMBER_ID, "member");
export const USER_B_ADMIN = authFor(USER_B_ID, "admin");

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

  return {
    playerExists: async (playerId) => playerIds.has(playerId),
    listByOwner: async (userId) =>
      state.items.filter((item) => item.userId === userId),
    findItem: async (userId, playerId) =>
      state.items.find(
        (item) => item.userId === userId && item.playerId === playerId,
      ) ?? null,
    findItemById: async (id) =>
      state.items.find((item) => item.id === id) ?? null,
    createItem: async (userId, playerId) => {
      const item = {
        id: nextId,
        userId,
        playerId,
      };
      nextId += 1;
      state.items.push(item);
      return item;
    },
    deleteItem: async (userId, playerId) => {
      const index = state.items.findIndex(
        (item) => item.userId === userId && item.playerId === playerId,
      );
      if (index === -1) {
        return false;
      }
      state.items.splice(index, 1);
      return true;
    },
    deleteItemById: async (id, userId) => {
      const index = state.items.findIndex(
        (item) => item.id === id && item.userId === userId,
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
        playerId: USER_A_PLAYER_ID,
      },
      {
        id: 2,
        userId: USER_B_ADMIN.userId,
        playerId: USER_B_PLAYER_ID,
      },
      {
        id: 3,
        userId: USER_A_MEMBER.userId,
        playerId: USER_A_MEMBER_PLAYER_ID,
      },
    ],
    players: [
      USER_A_PLAYER_ID,
      USER_B_PLAYER_ID,
      SHARED_PLAYER_ID,
      USER_A_MEMBER_PLAYER_ID,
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