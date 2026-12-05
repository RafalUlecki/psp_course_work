import { okFailure, okSuccess } from "hoverate/shared/result/okResult";

import {
  HitRateQueryParam,
  type NormalizedHitRateQuery,
} from "./hitRateQueryParam";
import { hitRateQuerySchema } from "./hitRateQuerySchema";
import { normalizeSearchParam } from "./normalizeSearchParam";
import type {
  ParseHitRateQueryProps,
  ParseHitRateQueryResult,
} from "./types/parseHitRateQuery";
import { firstZodErrorMessage } from "../../../platform/zod/firstZodIssueMessage";

const INVALID_HIT_RATE_QUERY_FALLBACK = "Invalid request.";

const normalizedHitRateQueryFromSearchParams = (
  searchParams: URLSearchParams,
): NormalizedHitRateQuery => ({
  playerId: normalizeSearchParam(searchParams, HitRateQueryParam.playerId),
  stat: normalizeSearchParam(searchParams, HitRateQueryParam.stat),
  line: normalizeSearchParam(searchParams, HitRateQueryParam.line),
  lastN: normalizeSearchParam(searchParams, HitRateQueryParam.lastN),
  opponent: normalizeSearchParam(searchParams, HitRateQueryParam.opponent),
  venue: normalizeSearchParam(searchParams, HitRateQueryParam.venue),
});

export const parseHitRateQuery = (
  props: ParseHitRateQueryProps,
): ParseHitRateQueryResult => {
  const { searchParams } = props;
  const query = normalizedHitRateQueryFromSearchParams(searchParams);
  const parsed = hitRateQuerySchema.safeParse(query);

  if (!parsed.success) {
    return okFailure(
      firstZodErrorMessage(parsed.error, INVALID_HIT_RATE_QUERY_FALLBACK),
    );
  }

  return okSuccess({ request: parsed.data });
};
