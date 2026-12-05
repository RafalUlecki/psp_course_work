import { okFailure, okSuccess } from "hoverate/shared/result/okResult";

import {
  accuracyQueryObjectInputSchema,
  accuracyQuerySchema,
} from "./accuracyQuerySchema";
import type {
  ParseAccuracyQueryProps,
  ParseAccuracyQueryResult,
} from "./types/parseAccuracyQuery";
import { firstZodErrorMessage } from "../../../platform/zod/firstZodIssueMessage";

const INVALID_ACCURACY_QUERY_FALLBACK = "Invalid request.";

export const parseAccuracyQuery = (
  props: ParseAccuracyQueryProps,
): ParseAccuracyQueryResult => {
  const { searchParams } = props;

  const from = searchParams.get("from")?.trim();
  const to = searchParams.get("to")?.trim();

  const fieldsParsed = accuracyQueryObjectInputSchema.safeParse({ from, to });

  if (!fieldsParsed.success) {
    return okFailure(
      firstZodErrorMessage(
        fieldsParsed.error,
        INVALID_ACCURACY_QUERY_FALLBACK,
      ),
    );
  }

  const parsed = accuracyQuerySchema.safeParse(fieldsParsed.data);

  if (!parsed.success) {
    return okFailure(
      firstZodErrorMessage(parsed.error, INVALID_ACCURACY_QUERY_FALLBACK),
    );
  }

  return okSuccess({ range: parsed.data });
};