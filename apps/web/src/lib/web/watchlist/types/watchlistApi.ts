export interface WatchlistItemDto {
  id: number;
  playerId: number;
}

export interface WatchlistListBody {
  userId: string;
  clientId: string;
  items: WatchlistItemDto[];
}