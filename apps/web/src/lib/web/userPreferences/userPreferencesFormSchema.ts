import { z } from "zod";

import { defaultLastNSchema } from "../clientSettings/defaultLastNSchema";

export const userPreferencesFormSchema = z.object({
  defaultLastN: defaultLastNSchema,
});

export type UserPreferencesFormValues = z.infer<
  typeof userPreferencesFormSchema
>;