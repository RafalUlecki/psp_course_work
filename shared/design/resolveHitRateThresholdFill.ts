import {
  HIT_RATE_THRESHOLD_HIGH,
  HIT_RATE_THRESHOLD_LOW,
} from "./tokens";

export type HitRateThresholdFill = "success" | "destructive" | "muted";

export const resolveHitRateThresholdFill = (
  hitRatePercent: number | null,
): HitRateThresholdFill => {
  if (hitRatePercent === null) {
    return "muted";
  }

  if (hitRatePercent >= HIT_RATE_THRESHOLD_HIGH) {
    return "success";
  }

  if (hitRatePercent <= HIT_RATE_THRESHOLD_LOW) {
    return "destructive";
  }

  return "muted";
};