import { z } from "zod";

import { REGISTRATION_MIN_PASSWORD_LENGTH } from "@/src/lib/platform/auth/errors";

import {
  SIGN_IN_EMAIL_REQUIRED_ERROR,
  SIGN_IN_INVALID_EMAIL_ERROR,
  SIGN_IN_PASSWORD_REQUIRED_ERROR,
} from "../errors";

export const REGISTER_PASSWORD_MIN_LENGTH_ERROR = `Password must be at least ${REGISTRATION_MIN_PASSWORD_LENGTH} characters.`;

export const registerFormSchema = z.object({
  email: z
    .string({ error: SIGN_IN_EMAIL_REQUIRED_ERROR })
    .trim()
    .min(1, SIGN_IN_EMAIL_REQUIRED_ERROR)
    .email(SIGN_IN_INVALID_EMAIL_ERROR),
  password: z
    .string({ error: SIGN_IN_PASSWORD_REQUIRED_ERROR })
    .min(1, SIGN_IN_PASSWORD_REQUIRED_ERROR)
    .min(REGISTRATION_MIN_PASSWORD_LENGTH, REGISTER_PASSWORD_MIN_LENGTH_ERROR),
});

export type RegisterFormValues = z.infer<typeof registerFormSchema>;