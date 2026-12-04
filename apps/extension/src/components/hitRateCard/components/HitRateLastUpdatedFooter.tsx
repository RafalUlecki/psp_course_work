import type { ReactElement } from "react";

import { STALE_AFTER_HOURS } from "../constants/dataFreshnessConstants";
import { formatLastUpdatedLabel } from "../utils/formatLastUpdatedLabel";
import { isDataStale } from "../utils/isDataStale";
import {
  LastUpdatedFooter,
  LastUpdatedStalePill,
} from "../hitRateCardStyles";

export interface HitRateLastUpdatedFooterProps {
  lastUpdatedAt: string;
}

export const HitRateLastUpdatedFooter = (
  props: HitRateLastUpdatedFooterProps,
): ReactElement => {
  const { lastUpdatedAt } = props;
  const nowMs = Date.now();
  const label = formatLastUpdatedLabel({ lastUpdatedAtIso: lastUpdatedAt, nowMs });
  const stale = isDataStale({
    lastUpdatedAtIso: lastUpdatedAt,
    nowMs,
    staleAfterHours: STALE_AFTER_HOURS,
  });

  if (stale) {
    return (
      <LastUpdatedStalePill data-prophover-last-updated="" data-prophover-stale="">
        {label}
      </LastUpdatedStalePill>
    );
  }

  return (
    <LastUpdatedFooter data-prophover-last-updated="">
      {label}
    </LastUpdatedFooter>
  );
};