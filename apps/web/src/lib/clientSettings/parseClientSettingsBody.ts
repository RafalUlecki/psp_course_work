import { parseJsonObject } from "psp_course_work/shared/http/parseJsonObject";
import { okFailure, okSuccess } from "psp_course_work/shared/result/okResult";

import { firstZodErrorMessage } from "../zod/firstZodIssueMessage";
import { defaultLastNSchema } from "./defaultLastNSchema";
import {
  INVALID_DEFAULT_LAST_N_ERROR,
  INVALID_JSON_BODY_ERROR,
  MISSING_DEFAULT_LAST_N_ERROR,
} from "./errors";
import type {
  ParseClientSettingsBodyProps,
  ParseClientSettingsBodyResult,
} from "./types/parseClientSettingsBody";

interface JsonClientSettingsBody {
  defaultLastN?: string | number | boolean | null;
  clientId?: string | number | boolean | null;
}

export const parseClientSettingsBody = (
  props: ParseClientSettingsBodyProps,
): ParseClientSettingsBodyResult => {
  const { bodyText } = props;
  const trimmed = bodyText.trim();

  if (trimmed === "") {
    return okFailure(MISSING_DEFAULT_LAST_N_ERROR);
  }

  const parsedJson = parseJsonObject<JsonClientSettingsBody>(trimmed);

  if (parsedJson === null) {
    return okFailure(INVALID_JSON_BODY_ERROR);
  }

  if (
    parsedJson.defaultLastN === undefined ||
    parsedJson.defaultLastN === null
  ) {
    return okFailure(MISSING_DEFAULT_LAST_N_ERROR);
  }

  const parsed = defaultLastNSchema.safeParse(parsedJson.defaultLastN);

  if (!parsed.success) {
    return okFailure(
      firstZodErrorMessage(parsed.error, INVALID_DEFAULT_LAST_N_ERROR),
    );
  }

  return okSuccess({ defaultLastN: parsed.data });
};
