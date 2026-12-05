import {
  HIT_STRIP_CELL_HIT,
  HIT_STRIP_CELL_MISS,
} from "psp_course_work/shared/hitRate/hitStripCell";

import { isHit } from "psp_course_work/shared/hitRate/isHit";
import type { HitRateGame } from "../hitRate/types/api";

export const buildHitStripCells = (props: {
  games: readonly HitRateGame[];
  line: number;
}): ("hit" | "miss")[] => {
  const { games, line } = props;

  return games.map((game) =>
    isHit(game.value, line) ? HIT_STRIP_CELL_HIT : HIT_STRIP_CELL_MISS,
  );
};