import { okFailure, okSuccess } from "hoverate/shared/result/okResult";

import {
  CompareQueryParam,
  type NormalizedCompareQuery,
} from "./compareQueryParam";
import { compareQuerySchema } from "./compareQuerySchema";
import { normalizeSearchParam } from "../../hitRate/query/normalizeSearchParam";
import type {
  ParseCompareQueryProps,
  ParseCompareQueryResult,
} from "./types/parseCompareQuery";
import { firstZodErrorMessage } from "../../../platform/zod/firstZodIssueMessage";

const INVALID_COMPARE_QUERY_FALLBACK = "Invalid request.";

const normalizedCompareQueryFromSearchParams = (
  searchParams: URLSearchParams,
): NormalizedCompareQuery => ({
  playerIdA: normalizeSearchParam(searchParams, CompareQueryParam.playerIdA),
  playerIdB: normalizeSearchParam(searchParams, CompareQueryParam.playerIdB),
  stat: normalizeSearchParam(searchParams, CompareQueryParam.stat),
  line: normalizeSearchParam(searchParams, CompareQueryParam.line),
  lastN: normalizeSearchParam(searchParams, CompareQueryParam.lastN),
});

export const parseCompareQuery = (
  props: ParseCompareQueryProps,
): ParseCompareQueryResult => {
  const { searchParams } = props;
  const query = normalizedCompareQueryFromSearchParams(searchParams);
  const parsed = compareQuerySchema.safeParse(query);

  if (!parsed.success) {
    return okFailure(
      firstZodErrorMessage(parsed.error, INVALID_COMPARE_QUERY_FALLBACK),
    );
  }

  return okSuccess({ request: parsed.data });
};