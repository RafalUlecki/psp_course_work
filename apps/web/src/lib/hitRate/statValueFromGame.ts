import type { StatKey } from "psp_course_work/shared/hitRate/statKey";

import type { PlayerGame } from "../gameLogs/types/playerGame";

interface GameWithStatColumns {
  pts: number;
  reb: number;
  ast: number;
}

export const statValueFromGame = (
  game: GameWithStatColumns,
  stat: StatKey,
): number => game[stat];

export const statValueFromPlayerGame = (
  game: PlayerGame,
  stat: StatKey,
): number => statValueFromGame(game, stat);