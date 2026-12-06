import { jsonHttpError } from "../../http/jsonHttpResult";

import { UNAUTHORIZED_ERROR } from "../errors";
import type { UnauthorizedHttpResult } from "./types/unauthorizedResult";

export const unauthorizedResult = (): UnauthorizedHttpResult =>
  jsonHttpError(401, UNAUTHORIZED_ERROR);
