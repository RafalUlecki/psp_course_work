import type { PlayerGame } from "../../gameLogs/types/playerGame";

export type GameLogLoader = (playerId: number) => Promise<PlayerGame[]>;

export type LastUpdatedAtLoader = () => Promise<string | null>;

export interface GetHitRateProps {
  searchParams: URLSearchParams;
}
