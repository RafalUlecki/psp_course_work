/**
 * PH-47 spike: throwaway example script (not imported by production code).
 * Run: cd apps/web && npx tsx scripts/spikes/probabilityEngineExample.ts
 */
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { DEMO_CSV_RELATIVE_PATH } from "@/src/lib/tooling/demoSeed/constants/demoSeedConstants";
import { parsePlayerStatisticsCsv } from "@/src/lib/tooling/demoSeed/parsePlayerStatistics";
import { rowsForPlayerIds } from "@/src/lib/tooling/demoSeed/selectDemoPlayers";
import type { PlayerStatisticsRow } from "@/src/lib/tooling/demoSeed/types/playerStatisticsRow";
import type { PlayerGame } from "@/src/lib/domains/gameLogs/types/playerGame";
import { computeHitRate } from "@/src/lib/domains/hitRate/computeHitRate";
import { filterGames } from "@/src/lib/domains/hitRate/filterGames";
import { isHit } from "hoverate/shared/hitRate/isHit";

const PLAYER_ID = 203999;
const STAT = "pts" as const;
const LINE = 24.5;
const LAST_N = 10;
const BETA_PRIOR_STRENGTH = 8;
const RECENCY_HALF_LIFE_DAYS = 14;

const SCRIPT_DIR = path.dirname(fileURLToPath(import.meta.url));
const APP_ROOT = path.resolve(SCRIPT_DIR, "../..");
const CSV_PATH = path.resolve(APP_ROOT, DEMO_CSV_RELATIVE_PATH);

const rowToPlayerGame = (row: PlayerStatisticsRow, index: number): PlayerGame => ({
  id: index,
  gameDate: row.gameDate,
  opponent: row.opponent,
  venue: row.venue,
  pts: row.points,
  reb: row.reboundsTotal,
  ast: row.assists,
});

const mean = (values: number[]): number => {
  if (values.length === 0) {
    return 0;
  }
  return values.reduce((sum, value) => sum + value, 0) / values.length;
};

const variance = (values: number[]): number => {
  if (values.length < 2) {
    return 0;
  }
  const mu = mean(values);
  return (
    values.reduce((sum, value) => sum + (value - mu) ** 2, 0) / (values.length - 1)
  );
};

const erf = (x: number): number => {
  const sign = x < 0 ? -1 : 1;
  const absX = Math.abs(x);
  const t = 1 / (1 + 0.3275911 * absX);
  const a1 = 0.254829592;
  const a2 = -0.284496736;
  const a3 = 1.421413741;
  const a4 = -1.453152027;
  const a5 = 1.061405429;
  const poly =
    t *
    (a1 +
      t * (a2 + t * (a3 + t * (a4 + t * a5))));
  return sign * (1 - poly * Math.exp(-absX * absX));
};

const normalCdf = (x: number): number => 0.5 * (1 + erf(x / Math.SQRT2));

const poissonPmf = (k: number, lambda: number): number => {
  if (lambda <= 0) {
    return k === 0 ? 1 : 0;
  }
  if (k < 0) {
    return 0;
  }
  let logTerm = -lambda + k * Math.log(lambda);
  for (let index = 2; index <= k; index += 1) {
    logTerm -= Math.log(index);
  }
  return Math.exp(logTerm);
};

const poissonTailAboveLine = (line: number, lambda: number): number => {
  const threshold = Math.floor(line);
  let cumulative = 0;
  for (let k = 0; k <= threshold; k += 1) {
    cumulative += poissonPmf(k, lambda);
  }
  return 1 - cumulative;
};

const negBinParams = (
  mu: number,
  varSample: number,
): { r: number; probSuccess: number } | null => {
  if (mu <= 0 || varSample <= mu) {
    return null;
  }
  const r = (mu * mu) / (varSample - mu);
  const probSuccess = r / (r + mu);
  return { r, probSuccess };
};

const logGamma = (z: number): number => {
  const coefficients = [
    76.18009172947146, -86.50532032941603, 24.01409824083091,
    -1.231739572450155, 0.1208650973866179e-2, -0.5395239384953e-5,
  ];
  const x = z;
  let y = z;
  let tmp = x + 5.5;
  tmp -= (x + 0.5) * Math.log(tmp);
  let ser = 1.000000000190015;
  for (const coefficient of coefficients) {
    y += 1;
    ser += coefficient / y;
  }
  return -tmp + Math.log(2.5066282746310005 * ser / x);
};

const negBinPmf = (k: number, r: number, probSuccess: number): number => {
  if (k < 0 || r <= 0 || probSuccess <= 0 || probSuccess >= 1) {
    return 0;
  }
  const logChoose =
    logGamma(k + r) - logGamma(r) - logGamma(k + 1);
  const logProb =
    logChoose +
    r * Math.log(probSuccess) +
    k * Math.log(1 - probSuccess);
  return Math.exp(logProb);
};

const negBinTailAboveLine = (
  line: number,
  r: number,
  probSuccess: number,
): number => {
  const threshold = Math.floor(line);
  let cumulative = 0;
  for (let k = 0; k <= threshold; k += 1) {
    cumulative += negBinPmf(k, r, probSuccess);
  }
  return 1 - cumulative;
};

const betaSmoothedHitProbability = (props: {
  hits: number;
  n: number;
  priorHitRate: number;
  priorStrength: number;
}): number => {
  const { hits, n, priorHitRate, priorStrength } = props;
  const alpha0 = priorStrength * priorHitRate;
  const beta0 = priorStrength * (1 - priorHitRate);
  const alpha = alpha0 + hits;
  const beta = beta0 + (n - hits);
  return alpha / (alpha + beta);
};

const recencyWeightedProbability = (props: {
  games: PlayerGame[];
  line: number;
  statKey: typeof STAT;
  referenceDate: Date;
  halfLifeDays: number;
}): number => {
  const { games, line, statKey, referenceDate, halfLifeDays } = props;
  const decay = Math.log(2) / halfLifeDays;
  let weightSum = 0;
  let hitWeightSum = 0;

  for (const game of games) {
    const daysAgo =
      (referenceDate.getTime() - game.gameDate.getTime()) / (1000 * 60 * 60 * 24);
    const weight = Math.exp(-decay * Math.max(0, daysAgo));
    weightSum += weight;
    if (isHit(game[statKey], line)) {
      hitWeightSum += weight;
    }
  }

  if (weightSum === 0) {
    return 0;
  }
  return hitWeightSum / weightSum;
};

const venueAdjustedProbability = (props: {
  games: PlayerGame[];
  line: number;
  statKey: typeof STAT;
  nextVenue: PlayerGame["venue"];
}): number => {
  const { games, line, statKey, nextVenue } = props;
  const sameVenue = games.filter((game) => game.venue === nextVenue);
  const otherVenue = games.filter((game) => game.venue !== nextVenue);

  const rateAll = computeHitRate(games, line, statKey);
  const rateVenue = computeHitRate(sameVenue, line, statKey);
  const rateOther = computeHitRate(otherVenue, line, statKey);

  if (
    rateAll === null ||
    rateVenue === null ||
    rateOther === null ||
    rateOther.hitRate === 0
  ) {
    return rateAll?.hitRate ?? 0;
  }

  const multiplier = rateVenue.hitRate / rateOther.hitRate;
  const adjusted = rateAll.hitRate * multiplier;
  return Math.min(1, Math.max(0, adjusted));
};

const formatPct = (p: number): string => `${(p * 100).toFixed(1)}%`;

const main = (): void => {
  const csvText = readFileSync(CSV_PATH, "utf8");
  const allRows = parsePlayerStatisticsCsv(csvText);
  const playerRows = rowsForPlayerIds({ playerIds: [PLAYER_ID], rows: allRows });
  const allGames = playerRows
    .map((row, index) => rowToPlayerGame(row, index))
    .sort((left, right) => right.gameDate.getTime() - left.gameDate.getTime());

  const playerName = playerRows[0]?.playerName ?? String(PLAYER_ID);
  const recent = filterGames(allGames, { lastN: LAST_N });
  const referenceGame = allGames[0];
  const seasonHit = computeHitRate(allGames, LINE, STAT);
  const plain = computeHitRate(recent, LINE, STAT);

  if (plain === null || seasonHit === null || referenceGame === undefined) {
    throw new Error("Insufficient data for example");
  }

  const statValues = recent.map((game) => game[STAT]);
  const mu = mean(statValues);
  const varSample = variance(statValues);

  const betaProb = betaSmoothedHitProbability({
    hits: plain.hits,
    n: plain.n,
    priorHitRate: seasonHit.hitRate,
    priorStrength: BETA_PRIOR_STRENGTH,
  });

  const normalProb = 1 - normalCdf((LINE - mu) / Math.sqrt(varSample || 1e-6));
  const poissonProb = poissonTailAboveLine(LINE, mu);
  const negBin = negBinParams(mu, varSample);
  const negBinProb =
    negBin === null
      ? poissonProb
      : negBinTailAboveLine(LINE, negBin.r, negBin.probSuccess);

  const recencyProb = recencyWeightedProbability({
    games: recent,
    line: LINE,
    statKey: STAT,
    referenceDate: referenceGame.gameDate,
    halfLifeDays: RECENCY_HALF_LIFE_DAYS,
  });

  const nextVenue = referenceGame.venue;
  const venueProb = venueAdjustedProbability({
    games: recent,
    line: LINE,
    statKey: STAT,
    nextVenue,
  });

  const ptsList = recent.map((game) => game.pts).join(", ");

  console.log("PH-47 probability engine example (seed CSV, no DB)");
  console.log(`CSV: ${CSV_PATH}`);
  console.log(
    `Player: ${playerName} (id ${PLAYER_ID}), stat=${STAT}, line=${LINE}, lastN=${LAST_N}`,
  );
  console.log(
    `Reference date (newest log): ${referenceGame.gameDate.toISOString().slice(0, 10)}`,
  );
  console.log(`Last ${LAST_N} PTS values (newest first): ${ptsList}`);
  console.log("");
  console.log("Plain hit rate (production today):");
  console.log(
    `  hits=${plain.hits}, n=${plain.n}, hitRate=${plain.hitRate.toFixed(4)} (${formatPct(plain.hitRate)})`,
  );
  console.log(
    `Season context: hits=${seasonHit.hits}, n=${seasonHit.n}, rate=${seasonHit.hitRate.toFixed(4)}`,
  );
  console.log("");
  console.log("Approach A — Beta prior toward season rate:");
  console.log(
    `  priorStrength=${BETA_PRIOR_STRENGTH}, priorHitRate=${seasonHit.hitRate.toFixed(4)}`,
  );
  console.log(`  P(over)≈${betaProb.toFixed(4)} (${formatPct(betaProb)})`);
  console.log("");
  console.log("Approach B — distribution fit on recent window:");
  console.log(`  sample mean=${mu.toFixed(3)}, sample var=${varSample.toFixed(3)}`);
  console.log(`  Normal P(X>line)=${normalProb.toFixed(4)} (${formatPct(normalProb)})`);
  console.log(`  Poisson P(X>line)=${poissonProb.toFixed(4)} (${formatPct(poissonProb)})`);
  if (negBin !== null) {
    console.log(
      `  NegBin(r=${negBin.r.toFixed(3)}, p=${negBin.probSuccess.toFixed(3)}) P(X>line)=${negBinProb.toFixed(4)} (${formatPct(negBinProb)})`,
    );
  }
  console.log("");
  console.log("Approach C — recency + venue adjustment:");
  console.log(`  halfLifeDays=${RECENCY_HALF_LIFE_DAYS}, recency P(over)=${recencyProb.toFixed(4)}`);
  console.log(
    `  next-game venue=${nextVenue}, venue-adjusted P(over)=${venueProb.toFixed(4)} (${formatPct(venueProb)})`,
  );
  console.log("");
  console.log(
    "Recent game log (date, opp, venue, pts, hit@line):",
  );
  for (const game of recent) {
    const hitMarker = isHit(game.pts, LINE) ? "HIT" : "miss";
    console.log(
      `  ${game.gameDate.toISOString().slice(0, 10)} ${game.opponent.padEnd(3)} ${game.venue.padEnd(4)} ${String(game.pts).padStart(2)} ${hitMarker}`,
    );
  }
};

main();