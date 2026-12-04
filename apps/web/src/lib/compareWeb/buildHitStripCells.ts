import { isHit } from "../hitRate/isHit";
import type { HitRateGame } from "../hitRate/types/api";

export type HitStripCellState = "hit" | "miss";

export const buildHitStripCells = (props: {
  games: readonly HitRateGame[];
  line: number;
}): HitStripCellState[] => {
  const { games, line } = props;

  return games.map((game) => (isHit(game.value, line) ? "hit" : "miss"));
};