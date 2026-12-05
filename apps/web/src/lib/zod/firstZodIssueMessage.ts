import type { z } from "zod";

export const FORM_FIELD_VALIDATION_FALLBACK = "Invalid value.";

export const firstZodIssueMessage = (
  issues: readonly { message: string }[],
  fallbackMessage: string,
): string => issues[0]?.message ?? fallbackMessage;

export const firstZodErrorMessage = (
  error: z.ZodError,
  fallbackMessage: string,
): string => firstZodIssueMessage(error.issues, fallbackMessage);

export const formFieldErrorMessage = (
  issues: readonly { message: string }[],
): string => firstZodIssueMessage(issues, FORM_FIELD_VALIDATION_FALLBACK);