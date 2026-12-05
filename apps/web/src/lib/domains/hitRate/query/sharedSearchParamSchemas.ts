import { z } from "zod";

import {
  INVALID_LAST_N_ERROR,
  INVALID_LINE_ERROR,
  INVALID_PLAYER_ID_ERROR,
  MISSING_LINE_ERROR,
} from "./errors";

export const playerIdSearchParamSchema = (missingMessage: string) =>
  z
    .string({ error: missingMessage })
    .refine((value) => Number.isInteger(Number(value)), {
      message: INVALID_PLAYER_ID_ERROR,
    })
    .transform((value) => Number(value));

export const lineSearchParamSchema = z
  .string({ error: MISSING_LINE_ERROR })
  .pipe(z.coerce.number({ error: INVALID_LINE_ERROR }))
  .refine((value) => Number.isFinite(value), { message: INVALID_LINE_ERROR });

export const lastNSearchParamSchema = z.optional(
  z.coerce
    .number({ error: INVALID_LAST_N_ERROR })
    .int(INVALID_LAST_N_ERROR)
    .positive(INVALID_LAST_N_ERROR),
);