import { z } from "zod";

import type { CompareRequest } from "../types/api";
import {
  INVALID_LAST_N_ERROR,
  INVALID_LINE_ERROR,
  INVALID_PLAYER_ID_ERROR,
  INVALID_STAT_ERROR,
  MISSING_LINE_ERROR,
  MISSING_PLAYER_ID_A_ERROR,
  MISSING_PLAYER_ID_B_ERROR,
} from "./errors";

const statSearchParamSchema = z
  .string({ error: INVALID_STAT_ERROR })
  .transform((value) => value.trim().toLowerCase())
  .pipe(
    z.union([z.literal("pts"), z.literal("reb"), z.literal("ast")], {
      error: INVALID_STAT_ERROR,
    }),
  );

const lineSearchParamSchema = z
  .string({ error: MISSING_LINE_ERROR })
  .pipe(z.coerce.number({ error: INVALID_LINE_ERROR }))
  .refine((value) => Number.isFinite(value), { message: INVALID_LINE_ERROR });

const lastNSearchParamSchema = z.optional(
  z.coerce
    .number({ error: INVALID_LAST_N_ERROR })
    .int(INVALID_LAST_N_ERROR)
    .positive(INVALID_LAST_N_ERROR),
);

const playerIdSearchParamSchema = (missingMessage: string) =>
  z
    .string({ error: missingMessage })
    .refine((value) => Number.isInteger(Number(value)), {
      message: INVALID_PLAYER_ID_ERROR,
    })
    .transform((value) => Number(value));

const compareQueryObjectSchema = z.object({
  playerIdA: playerIdSearchParamSchema(MISSING_PLAYER_ID_A_ERROR),
  playerIdB: playerIdSearchParamSchema(MISSING_PLAYER_ID_B_ERROR),
  stat: statSearchParamSchema,
  line: lineSearchParamSchema,
  lastN: lastNSearchParamSchema,
});

type ParsedCompareQueryFields = z.output<typeof compareQueryObjectSchema>;

const toCompareRequest = (fields: ParsedCompareQueryFields): CompareRequest => {
  const { playerIdA, playerIdB, stat, line, lastN } = fields;

  return {
    playerIdA,
    playerIdB,
    stat,
    line,
    ...(lastN === undefined ? {} : { lastN }),
  };
};

export const compareQuerySchema = compareQueryObjectSchema.transform(
  (parsedFields: ParsedCompareQueryFields) => toCompareRequest(parsedFields),
);