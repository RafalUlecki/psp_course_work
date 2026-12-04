export interface FormatLastUpdatedLabelProps {
  lastUpdatedAtIso: string;
  nowMs: number;
}

const MINUTE_MS = 60 * 1000;
const HOUR_MS = 60 * MINUTE_MS;
const DAY_MS = 24 * HOUR_MS;

export const formatLastUpdatedLabel = (
  props: FormatLastUpdatedLabelProps,
): string => {
  const { lastUpdatedAtIso, nowMs } = props;
  const updatedMs = Date.parse(lastUpdatedAtIso);

  if (Number.isNaN(updatedMs)) {
    return "Updated —";
  }

  const ageMs = Math.max(0, nowMs - updatedMs);

  if (ageMs < MINUTE_MS) {
    return "Updated just now";
  }

  if (ageMs < HOUR_MS) {
    const minutes = Math.floor(ageMs / MINUTE_MS);
    return `Updated ${minutes} m ago`;
  }

  if (ageMs < DAY_MS) {
    const hours = Math.floor(ageMs / HOUR_MS);
    return `Updated ${hours} h ago`;
  }

  const days = Math.floor(ageMs / DAY_MS);
  return `Updated ${days} d ago`;
};