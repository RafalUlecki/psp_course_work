import { parseJsonObject } from "psp_course_work/shared/http/parseJsonObject";
import { okFailure, okSuccess } from "psp_course_work/shared/result/okResult";
import { z } from "zod";

import { firstZodErrorMessage } from "../zod/firstZodIssueMessage";
import {
  INVALID_EMAIL_ERROR,
  INVALID_JSON_BODY_ERROR,
  INVALID_LOGIN_BODY_ERROR,
  MISSING_EMAIL_ERROR,
  MISSING_PASSWORD_ERROR,
} from "./errors";
import type {
  ParseLoginBodyProps,
  ParseLoginBodyResult,
} from "./types/parseLoginBody";

const loginBodySchema = z.object({
  email: z
    .string({ error: MISSING_EMAIL_ERROR })
    .trim()
    .min(1, MISSING_EMAIL_ERROR)
    .email(INVALID_EMAIL_ERROR)
    .transform((email) => email.toLowerCase()),
  password: z
    .string({ error: MISSING_PASSWORD_ERROR })
    .min(1, MISSING_PASSWORD_ERROR),
});

interface JsonLoginBody {
  email?: string | number | boolean | null;
  password?: string | number | boolean | null;
}

export const parseLoginBody = (
  props: ParseLoginBodyProps,
): ParseLoginBodyResult => {
  const { bodyText } = props;
  const trimmed = bodyText.trim();

  if (trimmed === "") {
    return okFailure(INVALID_LOGIN_BODY_ERROR);
  }

  const parsedJson = parseJsonObject<JsonLoginBody>(trimmed);

  if (parsedJson === null) {
    return okFailure(INVALID_JSON_BODY_ERROR);
  }

  const parsed = loginBodySchema.safeParse(parsedJson);

  if (!parsed.success) {
    return okFailure(
      firstZodErrorMessage(parsed.error, INVALID_LOGIN_BODY_ERROR),
    );
  }

  return okSuccess({
    email: parsed.data.email,
    password: parsed.data.password,
  });
};
