import { z } from "zod";

import type { CompareRequest } from "../types/api";
import { MISSING_PLAYER_ID_A_ERROR, MISSING_PLAYER_ID_B_ERROR } from "./errors";
import {
  lastNSearchParamSchema,
  lineSearchParamSchema,
  playerIdSearchParamSchema,
} from "../../hitRate/query/sharedSearchParamSchemas";
import { statSearchParamSchema } from "../../hitRate/query/statSearchParamSchema";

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