import { isStatKey } from "hoverate/shared/hitRate/statKey";

import { CompareQueryParam } from "../../domains/compare/query/compareQueryParam";
import type { CompareFormValues } from "./compareFormSchema";
import { COMPARE_DEMO_FORM_DEFAULTS } from "./demoDefaults";

const parsePlayerIdField = (raw: string | null): string | undefined => {
  if (raw === null) {
    return undefined;
  }

  const trimmed = raw.trim();

  if (trimmed === "") {
    return undefined;
  }

  const value = Number(trimmed);

  if (!Number.isInteger(value)) {
    return undefined;
  }

  return String(value);
};

const parseLineField = (raw: string | null): number | undefined => {
  if (raw === null) {
    return undefined;
  }

  const trimmed = raw.trim();

  if (trimmed === "") {
    return undefined;
  }

  const value = Number(trimmed);

  if (!Number.isFinite(value)) {
    return undefined;
  }

  return value;
};

const parseLastNField = (
  raw: string | null,
): CompareFormValues["lastN"] | undefined => {
  if (raw === null) {
    return undefined;
  }

  const trimmed = raw.trim();

  if (trimmed === "") {
    return undefined;
  }

  const value = Number(trimmed);

  if (value === 5 || value === 10) {
    return value;
  }

  return undefined;
};

export const mergeCompareFormFromSearchParams = (
  searchParams: URLSearchParams,
): CompareFormValues => {
  const merged: CompareFormValues = { ...COMPARE_DEMO_FORM_DEFAULTS };

  const playerIdA = parsePlayerIdField(
    searchParams.get(CompareQueryParam.playerIdA),
  );
  const playerIdB = parsePlayerIdField(
    searchParams.get(CompareQueryParam.playerIdB),
  );
  const statRaw = searchParams.get(CompareQueryParam.stat);
  const line = parseLineField(searchParams.get(CompareQueryParam.line));
  const lastN = parseLastNField(searchParams.get(CompareQueryParam.lastN));

  if (playerIdA !== undefined) {
    merged.playerIdA = playerIdA;
  }

  if (playerIdB !== undefined) {
    merged.playerIdB = playerIdB;
  }

  if (statRaw !== null) {
    const statTrimmed = statRaw.trim();

    if (statTrimmed !== "" && isStatKey(statTrimmed)) {
      merged.stat = statTrimmed;
    }
  }

  if (line !== undefined) {
    merged.line = line;
  }

  if (lastN !== undefined) {
    merged.lastN = lastN;
  }

  return merged;
};