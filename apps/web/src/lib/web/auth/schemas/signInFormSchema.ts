import { z } from "zod";

import {
  SIGN_IN_EMAIL_REQUIRED_ERROR,
  SIGN_IN_INVALID_EMAIL_ERROR,
  SIGN_IN_PASSWORD_REQUIRED_ERROR,
} from "../errors";

export const signInFormSchema = z.object({
  email: z
    .string({ error: SIGN_IN_EMAIL_REQUIRED_ERROR })
    .trim()
    .min(1, SIGN_IN_EMAIL_REQUIRED_ERROR)
    .email(SIGN_IN_INVALID_EMAIL_ERROR),
  password: z
    .string({ error: SIGN_IN_PASSWORD_REQUIRED_ERROR })
    .min(1, SIGN_IN_PASSWORD_REQUIRED_ERROR),
});

export type SignInFormValues = z.infer<typeof signInFormSchema>;

export const parseSignInFormValues = (
  values: SignInFormValues,
): SignInFormValues => signInFormSchema.parse(values);