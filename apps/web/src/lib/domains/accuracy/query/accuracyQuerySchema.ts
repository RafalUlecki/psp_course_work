import { z } from "zod";

import {
  FROM_AFTER_TO_ERROR,
  INVALID_FROM_ERROR,
  INVALID_TO_ERROR,
  MISSING_FROM_ERROR,
  MISSING_TO_ERROR,
} from "./errors";

const calendarDateStringSchema = (invalidMessage: string) =>
  z
    .string({ error: invalidMessage })
    .regex(/^\d{4}-\d{2}-\d{2}$/, invalidMessage)
    .refine(
      (value) =>
        !Number.isNaN(new Date(`${value}T00:00:00.000Z`).getTime()),
      invalidMessage,
    )
    .transform((value) => new Date(`${value}T00:00:00.000Z`));

export interface AccuracyDateRange {
  fromDate: Date;
  toDate: Date;
}

const accuracyQueryObjectSchema = z
  .object({
    from: calendarDateStringSchema(INVALID_FROM_ERROR),
    to: calendarDateStringSchema(INVALID_TO_ERROR),
  })
  .refine((value) => value.from <= value.to, {
    message: FROM_AFTER_TO_ERROR,
    path: ["to"],
  });

export const accuracyQuerySchema = accuracyQueryObjectSchema.transform(
  (value): AccuracyDateRange => ({
    fromDate: value.from,
    toDate: value.to,
  }),
);

export const accuracyQueryObjectInputSchema = z.object({
  from: z.string({ error: MISSING_FROM_ERROR }).min(1, MISSING_FROM_ERROR),
  to: z.string({ error: MISSING_TO_ERROR }).min(1, MISSING_TO_ERROR),
});