import {
  parseAuthTokenPairJson,
  type AuthTokenPairJsonFields,
} from "psp_course_work/shared/auth/parseAuthTokenPairJson";
import { parseJsonObject } from "psp_course_work/shared/http/parseJsonObject";
import { JSON_REQUEST_HEADERS } from "psp_course_work/shared/http/jsonRequest";
import { okFailure, okSuccess } from "psp_course_work/shared/result/okResult";

import {
  PERF_LOGIN_EMAIL,
  PERF_LOGIN_PASSWORD,
  PERF_LOGIN_PATH,
} from "./constants";
import { LOGIN_BODY_INVALID_ERROR, LOGIN_FAILED_ERROR } from "./errors";
import type { LoginDemoUserProps, LoginDemoUserResult } from "./types/loginDemoUser";

export const loginDemoUser = async (
  props: LoginDemoUserProps,
): Promise<LoginDemoUserResult> => {
  const { baseUrl, fetchImpl } = props;
  const url = new URL(PERF_LOGIN_PATH, baseUrl).toString();
  const response = await fetchImpl(url, {
    method: "POST",
    headers: JSON_REQUEST_HEADERS,
    body: JSON.stringify({
      email: PERF_LOGIN_EMAIL,
      password: PERF_LOGIN_PASSWORD,
    }),
  });
  const bodyText = await response.text();
  const json = parseJsonObject<AuthTokenPairJsonFields>(bodyText);
  const parsed = parseAuthTokenPairJson(json);

  if (response.status !== 200 || !parsed.ok) {
    return okFailure(
      `${LOGIN_FAILED_ERROR} ${json?.error ?? LOGIN_BODY_INVALID_ERROR} (HTTP ${response.status})`,
    );
  }

  return okSuccess({ token: parsed.token });
};