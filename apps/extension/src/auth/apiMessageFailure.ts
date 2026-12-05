import { okFailureBare } from "psp_course_work/shared/result/okResult";

import type { FetchHitRateFailureResponse } from "../lib/genericProp/types/hitRateMessage";

export const apiMessageFailure = (): FetchHitRateFailureResponse => okFailureBare();

export const apiMessageUnauthorized = (): FetchHitRateFailureResponse => ({
  ok: false,
  unauthorized: true,
});