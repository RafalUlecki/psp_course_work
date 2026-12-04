export interface IsDataStaleProps {
  lastUpdatedAtIso: string;
  nowMs: number;
  staleAfterHours: number;
}

export const isDataStale = (props: IsDataStaleProps): boolean => {
  const { lastUpdatedAtIso, nowMs, staleAfterHours } = props;
  const updatedMs = Date.parse(lastUpdatedAtIso);

  if (Number.isNaN(updatedMs)) {
    return false;
  }

  const ageMs = nowMs - updatedMs;
  const staleAfterMs = staleAfterHours * 60 * 60 * 1000;

  return ageMs >= staleAfterMs;
};