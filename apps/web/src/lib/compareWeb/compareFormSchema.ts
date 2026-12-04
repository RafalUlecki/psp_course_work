import { z } from "zod";

const playerIdFieldSchema = z
  .string()
  .min(1, "Select a player.")
  .refine((value) => Number.isInteger(Number(value)), {
    message: "Invalid player.",
  });

const statFieldSchema = z.union([
  z.literal("pts"),
  z.literal("reb"),
  z.literal("ast"),
]);

const lineFieldSchema = z.coerce
  .number()
  .refine((value) => Number.isFinite(value), {
    message: "Enter a valid line.",
  });

const lastNFieldSchema = z.union([z.literal(5), z.literal(10)]);

export const compareFormSchema = z.object({
  playerIdA: playerIdFieldSchema,
  playerIdB: playerIdFieldSchema,
  stat: statFieldSchema,
  line: lineFieldSchema,
  lastN: lastNFieldSchema,
});

export type CompareFormValues = z.infer<typeof compareFormSchema>;