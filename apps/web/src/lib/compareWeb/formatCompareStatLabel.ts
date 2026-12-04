import type { StatKey } from "../hitRate/types/computeHitRate";

export const formatCompareStatLabel = (stat: StatKey): string => stat.toUpperCase();