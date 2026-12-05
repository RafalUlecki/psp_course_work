import type { SettledPredictionMetricRow } from "./api";

export interface AccuracyPredictionReader {
  listSettledInShownDateRange: (props: {
    fromDate: Date;
    toDate: Date;
  }) => Promise<SettledPredictionMetricRow[]>;
}