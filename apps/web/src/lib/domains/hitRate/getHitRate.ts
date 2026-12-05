import { badRequestJson, jsonHttpOk } from "../../platform/http/jsonHttpResult";
import { getGameLogsByPlayerId } from "../gameLogs/getGameLogsByPlayerId";
import type { PlayerGame } from "../gameLogs/types/playerGame";
import { computeHitRate } from "./computeHitRate";
import { filterGames } from "./filterGames";
import { parseHitRateQuery } from "./query/parseHitRateQuery";
import type { StatKey } from "hoverate/shared/hitRate/statKey";
import type {
  HitRateFilters,
  HitRateGame,
  HitRateHttpResult,
  HitRateRequest,
} from "./types/api";
import type {
  GameLogLoader,
  GetHitRateProps,
  LastUpdatedAtLoader,
} from "./types/getHitRate";

interface ToHitRateGamesProps {
  games: PlayerGame[];
  stat: StatKey;
}

const toHitRateGames = (props: ToHitRateGamesProps): HitRateGame[] => {
  const { games, stat } = props;

  return games.map(
    (game): HitRateGame => ({
      gameDate: game.gameDate.toISOString(),
      opponent: game.opponent,
      venue: game.venue,
      value: game[stat],
    }),
  );
};

const echoFilters = (request: HitRateRequest): HitRateFilters => ({
  ...(request.lastN !== undefined ? { lastN: request.lastN } : {}),
  ...(request.opponent !== undefined ? { opponent: request.opponent } : {}),
  ...(request.venue !== undefined ? { venue: request.venue } : {}),
});

const nullLastUpdatedAtLoader: LastUpdatedAtLoader = async () => null;

export const getHitRate = async (
  props: GetHitRateProps,
  loadGameLogs: GameLogLoader = getGameLogsByPlayerId,
  loadLastUpdatedAt: LastUpdatedAtLoader = nullLastUpdatedAtLoader,
): Promise<HitRateHttpResult> => {
  const { searchParams } = props;
  const parsed = parseHitRateQuery({ searchParams });

  if (!parsed.ok) {
    return badRequestJson(parsed.error);
  }

  const { request } = parsed;
  const [games, lastUpdatedAt] = await Promise.all([
    loadGameLogs(request.playerId).then((loaded) =>
      filterGames(loaded, {
        lastN: request.lastN ?? 10,
        opponent: request.opponent,
        venue: request.venue,
      }),
    ),
    loadLastUpdatedAt(),
  ]);
  const computed = computeHitRate(games, request.line, request.stat);

  return jsonHttpOk(200, {
    playerId: request.playerId,
    stat: request.stat,
    line: request.line,
    filters: echoFilters(request),
    hitRate: computed === null ? null : computed.hitRate,
    hits: computed === null ? 0 : computed.hits,
    n: computed === null ? 0 : computed.n,
    games: toHitRateGames({ games, stat: request.stat }),
    lastUpdatedAt,
  });
};
