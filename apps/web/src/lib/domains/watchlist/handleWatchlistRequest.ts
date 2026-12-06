import { forbiddenResult } from "../../platform/auth/session/forbiddenResult";
import {
  isRequireAuthenticatedSessionOk,
  requireAuthenticatedSession,
} from "../../platform/auth/session/requireAuthenticatedSession";
import {
  badRequestJson,
  jsonHttpOk,
  methodNotAllowedJson,
  notFoundJson,
} from "../../platform/http/jsonHttpResult";
import { PLAYER_NOT_FOUND_ERROR, WATCHLIST_ITEM_NOT_FOUND_ERROR } from "./errors";
import { prismaWatchlistStore } from "./prismaWatchlistStore";
import { parseWatchlistItemIdQuery } from "./query/parseWatchlistItemId";
import {
  parseWatchlistPlayerIdBody,
  parseWatchlistPlayerIdQuery,
} from "./query/parseWatchlistPlayerId";
import type { WatchlistHttpResult } from "./types/api";
import type { HandleWatchlistRequestProps } from "./types/handleWatchlistRequest";
import type { WatchlistOwner, WatchlistStore } from "./types/watchlistStore";

const listForOwner = async (
  userId: WatchlistOwner,
  store: WatchlistStore,
): Promise<WatchlistHttpResult> => {
  const rows = await store.listByOwner(userId);

  return jsonHttpOk(200, {
    userId,
    items: rows.map((row) => ({ id: row.id, playerId: row.playerId })),
  });
};

const itemBelongsToOwner = (
  item: { userId: string },
  userId: WatchlistOwner,
): boolean => item.userId === userId;

const getItemForOwner = async (
  props: { userId: WatchlistOwner; searchParams: URLSearchParams },
  store: WatchlistStore,
): Promise<WatchlistHttpResult> => {
  const { userId, searchParams } = props;
  const parsed = parseWatchlistItemIdQuery({ searchParams });

  if (!parsed.ok) {
    return badRequestJson(parsed.error);
  }

  const item = await store.findItemById(parsed.id);
  if (item === null) {
    return notFoundJson(WATCHLIST_ITEM_NOT_FOUND_ERROR);
  }

  if (!itemBelongsToOwner(item, userId)) {
    return forbiddenResult();
  }

  return jsonHttpOk(200, {
    userId: item.userId,
    id: item.id,
    playerId: item.playerId,
  });
};

const addForOwner = async (
  props: { userId: WatchlistOwner; bodyText: string },
  store: WatchlistStore,
): Promise<WatchlistHttpResult> => {
  const { userId, bodyText } = props;
  const parsed = parseWatchlistPlayerIdBody({ bodyText });

  if (!parsed.ok) {
    return badRequestJson(parsed.error);
  }

  const playerExists = await store.playerExists(parsed.playerId);
  if (!playerExists) {
    return badRequestJson(PLAYER_NOT_FOUND_ERROR);
  }

  const existing = await store.findItem(userId, parsed.playerId);
  if (existing !== null) {
    return jsonHttpOk(200, {
      userId,
      playerId: parsed.playerId,
      id: existing.id,
    });
  }

  const created = await store.createItem(userId, parsed.playerId);

  return jsonHttpOk(201, {
    userId,
    playerId: parsed.playerId,
    id: created.id,
  });
};

const removeByPlayerId = async (
  props: { userId: WatchlistOwner; searchParams: URLSearchParams },
  store: WatchlistStore,
): Promise<WatchlistHttpResult> => {
  const { userId, searchParams } = props;
  const parsed = parseWatchlistPlayerIdQuery({ searchParams });

  if (!parsed.ok) {
    return badRequestJson(parsed.error);
  }

  await store.deleteItem(userId, parsed.playerId);

  return jsonHttpOk(200, {
    userId,
    playerId: parsed.playerId,
  });
};

const removeByItemId = async (
  props: { userId: WatchlistOwner; searchParams: URLSearchParams },
  store: WatchlistStore,
): Promise<WatchlistHttpResult> => {
  const { userId, searchParams } = props;
  const parsed = parseWatchlistItemIdQuery({ searchParams });

  if (!parsed.ok) {
    return badRequestJson(parsed.error);
  }

  const item = await store.findItemById(parsed.id);
  if (item === null) {
    return notFoundJson(WATCHLIST_ITEM_NOT_FOUND_ERROR);
  }

  if (!itemBelongsToOwner(item, userId)) {
    return forbiddenResult();
  }

  await store.deleteItemById(item.id, userId);

  return jsonHttpOk(200, {
    userId,
    id: item.id,
    playerId: item.playerId,
  });
};

interface ResolvedWatchlistOwner {
  ok: true;
  userId: WatchlistOwner;
}

interface UnresolvedWatchlistOwner {
  ok: false;
  result: WatchlistHttpResult;
}

type ResolveWatchlistOwnerResult =
  | ResolvedWatchlistOwner
  | UnresolvedWatchlistOwner;

const resolveWatchlistOwner = (
  props: HandleWatchlistRequestProps,
): ResolveWatchlistOwnerResult => {
  const session = requireAuthenticatedSession(props.auth);

  if (!isRequireAuthenticatedSessionOk(session)) {
    return { ok: false, result: session };
  }

  return {
    ok: true,
    userId: session.userId,
  };
};

export const handleWatchlistRequest = async (
  props: HandleWatchlistRequestProps,
  store: WatchlistStore = prismaWatchlistStore,
): Promise<WatchlistHttpResult> => {
  const { method, searchParams, bodyText } = props;
  const resolved = resolveWatchlistOwner(props);

  if (!resolved.ok) {
    return resolved.result;
  }

  const { userId } = resolved;

  if (method === "GET") {
    if (searchParams.get("id") !== null) {
      return getItemForOwner({ userId, searchParams }, store);
    }
    return listForOwner(userId, store);
  }

  if (method === "POST") {
    return addForOwner({ userId, bodyText }, store);
  }

  if (method === "DELETE") {
    if (searchParams.get("id") !== null) {
      return removeByItemId({ userId, searchParams }, store);
    }
    return removeByPlayerId({ userId, searchParams }, store);
  }

  return methodNotAllowedJson();
};