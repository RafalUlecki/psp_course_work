import type { HitRateGame } from "../types/hitRateApi";
import { isHit } from "psp_course_work/shared/hitRate/isHit";

export interface HitRateGameLogRow {
  key: string;
  dateLabel: string;
  opponentLabel: string;
  valueLabel: string;
  isHit: boolean;
}

interface MapHitRateGameLogRowProps {
  game: HitRateGame;
  line: number;
}

export const formatHitRateGameLogDate = (gameDateIso: string): string => {
  const date = new Date(gameDateIso);
  const month = String(date.getUTCMonth() + 1).padStart(2, "0");
  const day = String(date.getUTCDate()).padStart(2, "0");

  return `${month}-${day}`;
};

export const formatHitRateGameLogOpponent = (game: HitRateGame): string => {
  const prefix = game.venue === "home" ? "vs" : "@";

  return `${prefix} ${game.opponent}`;
};

export const mapHitRateGameLogRow = (
  props: MapHitRateGameLogRowProps,
): HitRateGameLogRow => {
  const { game, line } = props;

  return {
    key: `${game.gameDate}:${game.opponent}:${game.venue}`,
    dateLabel: formatHitRateGameLogDate(game.gameDate),
    opponentLabel: formatHitRateGameLogOpponent(game),
    valueLabel: String(game.value),
    isHit: isHit(game.value, line),
  };
};

export const mapHitRateGameLogRows = (props: {
  games: HitRateGame[];
  line: number;
}): HitRateGameLogRow[] => {
  const { games, line } = props;

  return games.map((game) => mapHitRateGameLogRow({ game, line }));
};