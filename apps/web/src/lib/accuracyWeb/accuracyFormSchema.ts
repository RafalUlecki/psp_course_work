import { z } from "zod";

export const accuracyFormSchema = z
  .object({
    from: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/, "Use YYYY-MM-DD."),
    to: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/, "Use YYYY-MM-DD."),
  })
  .refine(
    (value) =>
      !Number.isNaN(new Date(`${value.from}T00:00:00.000Z`).getTime()),
    {
      message: "Invalid from date.",
      path: ["from"],
    },
  )
  .refine(
    (value) => !Number.isNaN(new Date(`${value.to}T00:00:00.000Z`).getTime()),
    {
      message: "Invalid to date.",
      path: ["to"],
    },
  )
  .refine((value) => value.from <= value.to, {
    message: "From must be on or before to.",
    path: ["to"],
  });

export type AccuracyFormValues = z.infer<typeof accuracyFormSchema>;