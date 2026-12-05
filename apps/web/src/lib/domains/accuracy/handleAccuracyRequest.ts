import { badRequestJson, jsonHttpOk } from "../../platform/http/jsonHttpResult";
import { computeAccuracyMetrics } from "./computeAccuracy";
import { prismaAccuracyReader } from "./prismaAccuracyReader";
import { parseAccuracyQuery } from "./query/parseAccuracyQuery";
import type { AccuracyPredictionReader } from "./types/accuracyReader";
import type { AccuracyResponse } from "./types/api";

export interface HandleAccuracyRequestProps {
  searchParams: URLSearchParams;
  reader?: AccuracyPredictionReader;
}

const defaultReader = prismaAccuracyReader;

export interface HandleAccuracyRequestResult {
  status: number;
  body: AccuracyResponse | { error: string };
}

export const handleAccuracyRequest = async (
  props: HandleAccuracyRequestProps,
): Promise<HandleAccuracyRequestResult> => {
  const { searchParams, reader } = props;

  const parsed = parseAccuracyQuery({ searchParams });

  if (!parsed.ok) {
    return badRequestJson(parsed.error);
  }

  const activeReader = reader ?? defaultReader;
  const rows = await activeReader.listSettledInShownDateRange({
    fromDate: parsed.range.fromDate,
    toDate: parsed.range.toDate,
  });

  return jsonHttpOk(200, computeAccuracyMetrics(rows));
};