import { parseAuthTokenPairJson } from "psp_course_work/shared/auth/parseAuthTokenPairJson";
import type { AuthTokenPairJsonFields } from "psp_course_work/shared/auth/parseAuthTokenPairJson";
import { JSON_REQUEST_HEADERS } from "psp_course_work/shared/http/jsonRequest";
import { parseJsonObject } from "psp_course_work/shared/http/parseJsonObject";
import { fetchNetworkFailure } from "psp_course_work/shared/result/fetchKindResult";
import { okSuccess } from "psp_course_work/shared/result/okResult";

import {
  EMAIL_ALREADY_REGISTERED_ERROR,
  INVALID_REGISTER_BODY_ERROR,
} from "@/src/lib/auth/errors";

import { REGISTER_API_PATH } from "psp_course_work/shared/api/paths";
import type {
  PostWebRegisterProps,
  PostWebRegisterResult,
} from "./types/postWebRegister";

export const postWebRegister = async (
  props: PostWebRegisterProps,
): Promise<PostWebRegisterResult> => {
  const { email, password, registerPath, fetchImpl } = props;
  const path = registerPath.length > 0 ? registerPath : REGISTER_API_PATH;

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

  if (response.status === 409) {
    if (json?.error === EMAIL_ALREADY_REGISTERED_ERROR) {
      return { ok: false, kind: "email_taken" };
    }
    return { ok: false, kind: "email_taken" };
  }

  if (response.status === 400) {
    const message =
      typeof json?.error === "string"
        ? json.error
        : INVALID_REGISTER_BODY_ERROR;
    return { ok: false, kind: "validation", message };
  }

  if (response.status !== 201 || !pair.ok) {
    return { ok: false, kind: "unexpected" };
  }

  return okSuccess({
    token: pair.token,
    refreshToken: pair.refreshToken,
    accessExpiresAt: pair.accessExpiresAt,
  });
};