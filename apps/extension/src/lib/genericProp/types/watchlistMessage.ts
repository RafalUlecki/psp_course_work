import type { WATCHLIST_REQUEST_MESSAGE } from "../constants/genericPropConstants";

export interface WatchlistItemDto {
  playerId: number;
}

export interface WatchlistListBody {
  userId: string;
  items: WatchlistItemDto[];
}

export interface WatchlistGetMessage {
  type: typeof WATCHLIST_REQUEST_MESSAGE;
  method: "GET";
}

export interface WatchlistMutateMessage {
  type: typeof WATCHLIST_REQUEST_MESSAGE;
  method: "POST" | "DELETE";
  playerId: number;
}

export type WatchlistRequestMessage =
  | WatchlistGetMessage
  | WatchlistMutateMessage;

export interface WatchlistMutationBody {
  userId: string;
  playerId: number;
  id?: number;
}

export interface WatchlistRequestSuccess {
  ok: true;
  body: WatchlistListBody | WatchlistMutationBody;
}

export interface WatchlistRequestFailure {
  ok: false;
  unauthorized?: boolean;
}

export type WatchlistRequestResponse =
  | WatchlistRequestSuccess
  | WatchlistRequestFailure;