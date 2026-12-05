import { badRequestJson, jsonHttpOk } from "../../platform/http/jsonHttpResult";
import { HitRateQueryParam } from "../hitRate/query/hitRateQueryParam";
import { getGameLogsByPlayerId } from "../gameLogs/getGameLogsByPlayerId";
import { getHitRate } from "../hitRate/getHitRate";
import type { HitRateFilters } from "../hitRate/types/api";
import { parseCompareQuery } from "./query/parseCompareQuery";
import type { CompareHttpResult, ComparePlayerSide } from "./types/api";
import type { GameLogLoader, GetCompareProps } from "./types/getCompare";

const echoFilters = (request: {
  lastN?: number;
}): HitRateFilters => ({
  ...(request.lastN !== undefined ? { lastN: request.lastN } : {}),
});

const hitRateParamsForPlayer = (props: {
  playerId: number;
  stat: string;
  line: number;
  lastN?: number;
}): URLSearchParams => {
  const { playerId, stat, line, lastN } = props;
  const params = new URLSearchParams();

  params.set(HitRateQueryParam.playerId, String(playerId));
  params.set(HitRateQueryParam.stat, stat);
  params.set(HitRateQueryParam.line, String(line));

  if (lastN !== undefined) {
    params.set(HitRateQueryParam.lastN, String(lastN));
  }

  return params;
};

const toComparePlayerSide = (body: {
  playerId: number;
  hitRate: number | null;
  hits: number;
  n: number;
  games: ComparePlayerSide["games"];
}): ComparePlayerSide => ({
  playerId: body.playerId,
  hitRate: body.hitRate,
  hits: body.hits,
  n: body.n,
  games: body.games,
});

const loadPlayerSide = async (props: {
  playerId: number;
  stat: string;
  line: number;
  lastN?: number;
  loadGameLogs: GameLogLoader;
}): Promise<ComparePlayerSide> => {
  const { playerId, stat, line, lastN, loadGameLogs } = props;
  const result = await getHitRate(
    {
      searchParams: hitRateParamsForPlayer({ playerId, stat, line, lastN }),
    },
    loadGameLogs,
  );

  if (result.status !== 200) {
    return {
      playerId,
      hitRate: null,
      hits: 0,
      n: 0,
      games: [],
    };
  }

  return toComparePlayerSide(result.body);
};

export const getCompare = async (
  props: GetCompareProps,
  loadGameLogs: GameLogLoader = getGameLogsByPlayerId,
): Promise<CompareHttpResult> => {
  const { searchParams } = props;
  const parsed = parseCompareQuery({ searchParams });

  if (!parsed.ok) {
    return badRequestJson(parsed.error);
  }

  const { request } = parsed;
  const shared = {
    stat: request.stat,
    line: request.line,
    lastN: request.lastN,
  };

  const [playerA, playerB] = await Promise.all([
    loadPlayerSide({
      playerId: request.playerIdA,
      ...shared,
      loadGameLogs,
    }),
    loadPlayerSide({
      playerId: request.playerIdB,
      ...shared,
      loadGameLogs,
    }),
  ]);

  return jsonHttpOk(200, {
    stat: request.stat,
    line: request.line,
    filters: echoFilters(request),
    playerA,
    playerB,
  });
};