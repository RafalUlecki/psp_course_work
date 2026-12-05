import { STAT_KEYS } from "hoverate/shared/hitRate/statKey";
import { z } from "zod";

import { defaultLastNSchema } from "../../domains/userPreferences/defaultLastNSchema";

const playerIdFieldSchema = z
  .string()
  .min(1, "Select a player.")
  .refine((value) => Number.isInteger(Number(value)), {
    message: "Invalid player.",
  });

const statFieldSchema = z.enum(STAT_KEYS);

const lineFieldSchema = z.coerce
  .number()
  .refine((value) => Number.isFinite(value), {
    message: "Enter a valid line.",
  });

export const compareFormSchema = z.object({
  playerIdA: playerIdFieldSchema,
  playerIdB: playerIdFieldSchema,
  stat: statFieldSchema,
  line: lineFieldSchema,
  lastN: defaultLastNSchema,
});

export type CompareFormValues = z.infer<typeof compareFormSchema>;