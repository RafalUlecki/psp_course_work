import { JSON_REQUEST_HEADERS } from "psp_course_work/shared/http/jsonRequest";
import { parseJsonObject } from "psp_course_work/shared/http/parseJsonObject";

import { INVALID_CREDENTIALS_ERROR } from "@/src/lib/auth/errors";

import { LOGIN_API_PATH } from "psp_course_work/shared/api/paths";
import type {
  PostWebLoginProps,
  PostWebLoginResult,
} from "./types/postWebLogin";

interface LoginJsonBody {
  token?: string;
  refreshToken?: string;
  accessExpiresAt?: string;
  error?: string;
}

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
    return { ok: false, kind: "network" };
  }

  const bodyText = await response.text();
  const parsed = parseJsonObject<LoginJsonBody>(bodyText);

  if (response.status === 401) {
    if (parsed?.error === INVALID_CREDENTIALS_ERROR) {
      return { ok: false, kind: "invalid_credentials" };
    }
    return { ok: false, kind: "invalid_credentials" };
  }

  if (
    response.status !== 200 ||
    parsed === null ||
    typeof parsed.token !== "string" ||
    typeof parsed.refreshToken !== "string" ||
    typeof parsed.accessExpiresAt !== "string"
  ) {
    return { ok: false, kind: "unexpected" };
  }

  return {
    ok: true,
    token: parsed.token,
    refreshToken: parsed.refreshToken,
    accessExpiresAt: parsed.accessExpiresAt,
  };
};