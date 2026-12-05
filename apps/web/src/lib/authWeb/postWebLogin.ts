import { parseAuthTokenPairJson } from "psp_course_work/shared/auth/parseAuthTokenPairJson";
import type { AuthTokenPairJsonFields } from "psp_course_work/shared/auth/parseAuthTokenPairJson";
import { LOGIN_API_PATH } from "psp_course_work/shared/api/paths";
import { JSON_REQUEST_HEADERS } from "psp_course_work/shared/http/jsonRequest";
import { parseJsonObject } from "psp_course_work/shared/http/parseJsonObject";
import { fetchNetworkFailure } from "psp_course_work/shared/result/fetchKindResult";
import { okSuccess } from "psp_course_work/shared/result/okResult";

import { INVALID_CREDENTIALS_ERROR } from "@/src/lib/auth/errors";

import type {
  PostWebLoginProps,
  PostWebLoginResult,
} from "./types/postWebLogin";

export const postWebLogin = async (
  props: PostWebLoginProps,
): Promise<PostWebLoginResult> => {
  const { email, password, loginPath, fetchImpl } = props;
  const path = loginPath.length > 0 ? loginPath : LOGIN_API_PATH;

  let response: Response;

  try {
    response = await fetchImpl(path, {
      method: "POST",
      headers: JSON_REQUEST_HEADERS,
      body: JSON.stringify({ email: email.trim().toLowerCase(), password }),
    });
  } catch {
    return fetchNetworkFailure();
  }

  const bodyText = await response.text();
  const json = parseJsonObject<AuthTokenPairJsonFields>(bodyText);
  const pair = parseAuthTokenPairJson(json);

  if (response.status === 401) {
    if (json?.error === INVALID_CREDENTIALS_ERROR) {
      return { ok: false, kind: "invalid_credentials" };
    }
    return { ok: false, kind: "invalid_credentials" };
  }

  if (response.status !== 200 || !pair.ok) {
    return { ok: false, kind: "unexpected" };
  }

  return okSuccess({
    token: pair.token,
    refreshToken: pair.refreshToken,
    accessExpiresAt: pair.accessExpiresAt,
  });
};