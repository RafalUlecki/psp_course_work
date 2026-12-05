export interface WatchlistItemDto {
  id: number;
  playerId: number;
}

export interface WatchlistListBody {
  userId: string;
  items: WatchlistItemDto[];
}