export interface AccuracyBucket {
  range: string;
  count: number;
  shownAvg: number;
  actualOverRate: number;
}

export interface AccuracyResponse {
  settled: number;
  correct: number;
  accuracy: number | null;
  brier: number | null;
  buckets: AccuracyBucket[];
}

export interface SettledPredictionMetricRow {
  hitRate: number;
  outcomeOver: boolean;
}