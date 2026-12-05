import { okFailure, okSuccess } from "hoverate/shared/result/okResult";
import { z } from "zod";

import { firstZodErrorMessage } from "../../platform/zod/firstZodIssueMessage";
import { DEFAULT_TRENDING_LIMIT, MAX_TRENDING_LIMIT } from "./constants";
import { INVALID_TRENDING_LIMIT_ERROR } from "./errors";
import type {
  ParseTrendingLimitProps,
  ParseTrendingLimitResult,
} from "./types/parseTrendingLimit";

const trendingLimitSchema = z.coerce
  .number({ error: INVALID_TRENDING_LIMIT_ERROR })
  .int(INVALID_TRENDING_LIMIT_ERROR)
  .min(1, INVALID_TRENDING_LIMIT_ERROR)
  .max(MAX_TRENDING_LIMIT, INVALID_TRENDING_LIMIT_ERROR);

export const parseTrendingLimit = (
  props: ParseTrendingLimitProps,
): ParseTrendingLimitResult => {
  const { searchParams } = props;
  const raw = searchParams.get("limit");

  if (raw === null || raw.trim() === "") {
    return okSuccess({ limit: DEFAULT_TRENDING_LIMIT });
  }

  const parsed = trendingLimitSchema.safeParse(raw.trim());

  if (!parsed.success) {
    return okFailure(
      firstZodErrorMessage(parsed.error, INVALID_TRENDING_LIMIT_ERROR),
    );
  }

  return okSuccess({ limit: parsed.data });
};
