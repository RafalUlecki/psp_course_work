export interface WatchlistItemRecord {
  id: number;
  userId: string;
  playerId: number;
}

export type WatchlistOwner = string;

export interface WatchlistStore {
  playerExists: (playerId: number) => Promise<boolean>;
  listByOwner: (userId: WatchlistOwner) => Promise<WatchlistItemRecord[]>;
  findItem: (
    userId: WatchlistOwner,
    playerId: number,
  ) => Promise<WatchlistItemRecord | null>;
  findItemById: (id: number) => Promise<WatchlistItemRecord | null>;
  createItem: (
    userId: WatchlistOwner,
    playerId: number,
  ) => Promise<WatchlistItemRecord>;
  deleteItem: (userId: WatchlistOwner, playerId: number) => Promise<boolean>;
  deleteItemById: (id: number, userId: WatchlistOwner) => Promise<boolean>;
}