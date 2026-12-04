import assert from "node:assert/strict";
import { describe, it, mock } from "node:test";

import type { PlayerGame } from "../gameLogs/types/playerGame";
import {
  SAMPLE_HIT_RATE_PLAYER_ID,
  sampleHitRateGames,
} from "../hitRate/fixtures/sampleGames";
import {
  compareQueryParamNames,
  CompareQueryParam,
} from "./query/compareQueryParam";
import {
  INVALID_PLAYER_ID_ERROR,
  MISSING_PLAYER_ID_B_ERROR,
} from "./query/errors";
import { getCompare } from "./getCompare";
import type { GameLogLoader } from "./types/getCompare";

type CompareQuery = Partial<Record<(typeof compareQueryParamNames)[number], string>>;

const toSearchParams = (query: CompareQuery): URLSearchParams => {
  const params = new URLSearchParams();

  for (const key of compareQueryParamNames) {
    const value = query[key];

    if (value !== undefined) {
      params.set(key, value);
    }
  }

  return params;
};

const requiredQuery: CompareQuery = {
  [CompareQueryParam.playerIdA]: SAMPLE_HIT_RATE_PLAYER_ID,
  [CompareQueryParam.playerIdB]: "2",
  stat: "PTS",
  line: "24.5",
  lastN: "10",
};

const loadFixtureForPlayerOne: GameLogLoader = async (playerId: number) =>
  playerId === Number(SAMPLE_HIT_RATE_PLAYER_ID) ? sampleHitRateGames : [];

const getCompareForTests = (query: CompareQuery, loader?: GameLogLoader) =>
  getCompare({ searchParams: toSearchParams(query) }, loader ?? loadFixtureForPlayerOne);

describe("getCompare", () => {
  it("should return hitRate 0.7 for playerA when fixture games and line 24.5 are used", async () => {
    const result = await getCompareForTests(requiredQuery);

    assert.equal(
      result.status === 200 ? result.body.playerA.hitRate : null,
      0.7,
    );
  });

  it("should return the empty shape for playerB when the loader returns no games", async () => {
    const result = await getCompareForTests(requiredQuery);

    assert.deepEqual(
      result.status === 200
        ? {
            hitRate: result.body.playerB.hitRate,
            hits: result.body.playerB.hits,
            n: result.body.playerB.n,
          }
        : null,
      { hitRate: null, hits: 0, n: 0 },
    );
  });

  it("should return 400 when playerIdB is omitted", async () => {
    const result = await getCompareForTests({
      [CompareQueryParam.playerIdA]: SAMPLE_HIT_RATE_PLAYER_ID,
      stat: "PTS",
      line: "24.5",
    });

    assert.equal(result.status, 400);
  });

  it("should return Missing playerIdB when playerIdB is omitted", async () => {
    const result = await getCompareForTests({
      [CompareQueryParam.playerIdA]: SAMPLE_HIT_RATE_PLAYER_ID,
      stat: "PTS",
      line: "24.5",
    });

    assert.equal(
      result.status === 400 ? result.body.error : null,
      MISSING_PLAYER_ID_B_ERROR,
    );
  });

  it("should return Invalid playerId when playerIdA is not a number", async () => {
    const result = await getCompareForTests({
      ...requiredQuery,
      [CompareQueryParam.playerIdA]: "abc",
    });

    assert.equal(
      result.status === 400 ? result.body.error : null,
      INVALID_PLAYER_ID_ERROR,
    );
  });

  it("should call the loader once per player when two player ids are provided", async () => {
    const loadGameLogs = mock.fn(
      async (playerId: number): Promise<PlayerGame[]> =>
        playerId === Number(SAMPLE_HIT_RATE_PLAYER_ID) ? sampleHitRateGames : [],
    );

    await getCompareForTests(requiredQuery, loadGameLogs);

    assert.equal(loadGameLogs.mock.callCount(), 2);
  });
});