import type {
  AccuracyBucket,
  AccuracyResponse,
  SettledPredictionMetricRow,
} from "./types/api";

const BUCKET_COUNT = 10;
const BUCKET_WIDTH = 0.1;

const predictedOver = (hitRate: number): boolean => hitRate >= 0.5;

const isPredictionCorrect = (row: SettledPredictionMetricRow): boolean =>
  predictedOver(row.hitRate) === row.outcomeOver;

const bucketIndexForHitRate = (hitRate: number): number => {
  if (hitRate >= 1) {
    return BUCKET_COUNT - 1;
  }

  const index = Math.floor(hitRate / BUCKET_WIDTH);
  return Math.min(BUCKET_COUNT - 1, Math.max(0, index));
};

const bucketRangeLabel = (index: number): string => {
  const start = index * BUCKET_WIDTH;
  const end = start + BUCKET_WIDTH;
  return `${start.toFixed(1)}–${end.toFixed(1)}`;
};

const emptyBuckets = (): AccuracyBucket[] =>
  Array.from({ length: BUCKET_COUNT }, (_unused, index) => ({
    range: bucketRangeLabel(index),
    count: 0,
    shownAvg: 0,
    actualOverRate: 0,
  }));

export const computeAccuracyMetrics = (
  rows: SettledPredictionMetricRow[],
): AccuracyResponse => {
  const settled = rows.length;

  if (settled === 0) {
    return {
      settled: 0,
      correct: 0,
      accuracy: null,
      brier: null,
      buckets: emptyBuckets(),
    };
  }

  let correct = 0;
  let brierSum = 0;
  const bucketRows: SettledPredictionMetricRow[][] = Array.from(
    { length: BUCKET_COUNT },
    () => [],
  );

  for (const row of rows) {
    if (isPredictionCorrect(row)) {
      correct += 1;
    }

    const outcomeNumeric = row.outcomeOver ? 1 : 0;
    const delta = row.hitRate - outcomeNumeric;
    brierSum += delta * delta;

    const index = bucketIndexForHitRate(row.hitRate);
    bucketRows[index].push(row);
  }

  const buckets: AccuracyBucket[] = bucketRows.map((group, index) => {
    if (group.length === 0) {
      return {
        range: bucketRangeLabel(index),
        count: 0,
        shownAvg: 0,
        actualOverRate: 0,
      };
    }

    const shownSum = group.reduce((sum, row) => sum + row.hitRate, 0);
    const overCount = group.reduce(
      (sum, row) => sum + (row.outcomeOver ? 1 : 0),
      0,
    );

    return {
      range: bucketRangeLabel(index),
      count: group.length,
      shownAvg: shownSum / group.length,
      actualOverRate: overCount / group.length,
    };
  });

  return {
    settled,
    correct,
    accuracy: correct / settled,
    brier: brierSum / settled,
    buckets,
  };
};