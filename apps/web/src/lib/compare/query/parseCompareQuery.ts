import { z } from "zod";

import {
  CompareQueryParam,
  type NormalizedCompareQuery,
} from "./compareQueryParam";
import { compareQuerySchema } from "./compareQuerySchema";
import type {
  ParseCompareQueryProps,
  ParseCompareQueryResult,
} from "./types/parseCompareQuery";

const normalizeQueryParam = (
  searchParams: URLSearchParams,
  key: CompareQueryParam,
): string | undefined => {
  const value = searchParams.get(key);

  if (value === null) {
    return undefined;
  }

  const trimmed = value.trim();

  if (trimmed === "") {
    return undefined;
  }

  return trimmed;
};

const normalizedCompareQueryFromSearchParams = (
  searchParams: URLSearchParams,
): NormalizedCompareQuery => ({
  playerIdA: normalizeQueryParam(searchParams, CompareQueryParam.playerIdA),
  playerIdB: normalizeQueryParam(searchParams, CompareQueryParam.playerIdB),
  stat: normalizeQueryParam(searchParams, CompareQueryParam.stat),
  line: normalizeQueryParam(searchParams, CompareQueryParam.line),
  lastN: normalizeQueryParam(searchParams, CompareQueryParam.lastN),
});

const firstZodErrorMessage = (error: z.ZodError): string =>
  error.issues[0]?.message ?? "Invalid request.";

export const parseCompareQuery = (
  props: ParseCompareQueryProps,
): ParseCompareQueryResult => {
  const { searchParams } = props;
  const query = normalizedCompareQueryFromSearchParams(searchParams);
  const parsed = compareQuerySchema.safeParse(query);

  if (!parsed.success) {
    return { ok: false, error: firstZodErrorMessage(parsed.error) };
  }

  return { ok: true, request: parsed.data };
};