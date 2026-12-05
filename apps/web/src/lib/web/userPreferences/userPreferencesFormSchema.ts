import { z } from "zod";

import { defaultLastNSchema } from "../../domains/userPreferences/defaultLastNSchema";

export const userPreferencesFormSchema = z.object({
  defaultLastN: defaultLastNSchema,
});

export type UserPreferencesFormValues = z.infer<
  typeof userPreferencesFormSchema
>;