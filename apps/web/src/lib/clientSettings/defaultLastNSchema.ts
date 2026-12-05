import { DEFAULT_LAST_N_VALUES } from "psp_course_work/shared/clientSettings/defaultLastN";
import { z } from "zod";

import { INVALID_DEFAULT_LAST_N_ERROR } from "./errors";

const defaultLastNZodLiterals = [
  z.literal(DEFAULT_LAST_N_VALUES[0]),
  z.literal(DEFAULT_LAST_N_VALUES[1]),
] as const;

export const defaultLastNSchema = z.union(defaultLastNZodLiterals, {
  error: INVALID_DEFAULT_LAST_N_ERROR,
});