import { jsonHttpError } from "../../http/jsonHttpResult";

import { FORBIDDEN_ERROR } from "../errors";
import type { ForbiddenHttpResult } from "./types/forbiddenResult";

export const forbiddenResult = (): ForbiddenHttpResult =>
  jsonHttpError(403, FORBIDDEN_ERROR);
