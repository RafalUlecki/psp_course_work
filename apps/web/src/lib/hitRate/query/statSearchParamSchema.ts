import { STAT_KEYS } from "psp_course_work/shared/hitRate/statKey";
import { z } from "zod";

import { INVALID_STAT_ERROR } from "./errors";

export const statSearchParamSchema = z
  .string({ error: INVALID_STAT_ERROR })
  .transform((value) => value.trim().toLowerCase())
  .pipe(z.enum(STAT_KEYS, { error: INVALID_STAT_ERROR }));