import { JSON_REQUEST_HEADERS } from "psp_course_work/shared/http/jsonRequest";

import {
  EMAIL_ALREADY_REGISTERED_ERROR,
  INVALID_REGISTER_BODY_ERROR,
} from "@/src/lib/auth/errors";

import { REGISTER_API_PATH } from "psp_course_work/shared/api/paths";
import type {
  PostWebRegisterProps,
  PostWebRegisterResult,
} from "./types/postWebRegister";

interface RegisterJsonBody {
  token?: string;
  refreshToken?: string;
  accessExpiresAt?: string;
  error?: string;
}

const parseRegisterJson = (text: string): RegisterJsonBody | null => {
  try {
    const value: RegisterJsonBody = JSON.parse(text);
    if (value === null || typeof value !== "object" || Array.isArray(value)) {
      return null;
    }
    return value;
  } catch {
    return null;
  }
};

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
    return { ok: false, kind: "network" };
  }

  const bodyText = await response.text();
  const parsed = parseRegisterJson(bodyText);

  if (response.status === 409) {
    if (parsed?.error === EMAIL_ALREADY_REGISTERED_ERROR) {
      return { ok: false, kind: "email_taken" };
    }
    return { ok: false, kind: "email_taken" };
  }

  if (response.status === 400) {
    const message =
      typeof parsed?.error === "string"
        ? parsed.error
        : INVALID_REGISTER_BODY_ERROR;
    return { ok: false, kind: "validation", message };
  }

  if (
    response.status !== 201 ||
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