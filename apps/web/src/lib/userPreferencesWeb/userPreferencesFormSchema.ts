import { z } from "zod";

const defaultLastNFieldSchema = z.union([z.literal(5), z.literal(10)]);

export const userPreferencesFormSchema = z.object({
  defaultLastN: defaultLastNFieldSchema,
});

export type UserPreferencesFormValues = z.infer<
  typeof userPreferencesFormSchema
>;