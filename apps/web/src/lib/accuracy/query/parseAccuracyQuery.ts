import { z } from "zod";

import {
  accuracyQueryObjectInputSchema,
  accuracyQuerySchema,
} from "./accuracyQuerySchema";
import type {
  ParseAccuracyQueryProps,
  ParseAccuracyQueryResult,
} from "./types/parseAccuracyQuery";

const firstZodErrorMessage = (error: z.ZodError): string =>
  error.issues[0]?.message ?? "Invalid request.";

export const parseAccuracyQuery = (
  props: ParseAccuracyQueryProps,
): ParseAccuracyQueryResult => {
  const { searchParams } = props;

  const from = searchParams.get("from")?.trim();
  const to = searchParams.get("to")?.trim();

  const fieldsParsed = accuracyQueryObjectInputSchema.safeParse({ from, to });

  if (!fieldsParsed.success) {
    return { ok: false, error: firstZodErrorMessage(fieldsParsed.error) };
  }

  const parsed = accuracyQuerySchema.safeParse(fieldsParsed.data);

  if (!parsed.success) {
    return { ok: false, error: firstZodErrorMessage(parsed.error) };
  }

  return { ok: true, range: parsed.data };
};