import {
  HIT_STRIP_CELL_HIT,
  HIT_STRIP_CELL_MISS,
} from "hoverate/shared/hitRate/hitStripCell";

import { isHit } from "hoverate/shared/hitRate/isHit";
import type { HitRateGame } from "../../domains/hitRate/types/api";

export const buildHitStripCells = (props: {
  games: readonly HitRateGame[];
  line: number;
}): ("hit" | "miss")[] => {
  const { games, line } = props;

  return games.map((game) =>
    isHit(game.value, line) ? HIT_STRIP_CELL_HIT : HIT_STRIP_CELL_MISS,
  );
};