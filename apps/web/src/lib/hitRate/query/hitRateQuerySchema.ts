import { GAME_VENUES } from "psp_course_work/shared/gameLogs/venue";
import { z } from "zod";

import {
  INVALID_PLAYER_ID_ERROR,
  INVALID_VENUE_ERROR,
  MISSING_PLAYER_ID_ERROR,
} from "./errors";
import type { HitRateRequest } from "../types/api";
import {
  lastNSearchParamSchema,
  lineSearchParamSchema,
} from "./sharedSearchParamSchemas";
import { statSearchParamSchema } from "./statSearchParamSchema";

const venueSearchParamSchema = z
  .enum(GAME_VENUES, { error: INVALID_VENUE_ERROR })
  .optional();

const playerIdSearchParamSchema = z
  .string({ error: MISSING_PLAYER_ID_ERROR })
  .refine((value) => Number.isInteger(Number(value)), {
    message: INVALID_PLAYER_ID_ERROR,
  })
  .transform((value) => Number(value));

const hitRateQueryObjectSchema = z.object({
  playerId: playerIdSearchParamSchema,
  stat: statSearchParamSchema,
  line: lineSearchParamSchema,
  lastN: lastNSearchParamSchema,
  venue: venueSearchParamSchema,
  opponent: z.string().optional(),
});

type ParsedHitRateQueryFields = z.output<typeof hitRateQueryObjectSchema>;

const toHitRateRequest = (fields: ParsedHitRateQueryFields): HitRateRequest => {
  const { playerId, stat, line, lastN, venue, opponent } = fields;

  return {
    playerId,
    stat,
    line,
    ...(lastN === undefined ? {} : { lastN }),
    ...(opponent === undefined ? {} : { opponent }),
    ...(venue === undefined ? {} : { venue }),
  };
};

export const hitRateQuerySchema = hitRateQueryObjectSchema.transform(
  (parsedFields: ParsedHitRateQueryFields) => toHitRateRequest(parsedFields),
);