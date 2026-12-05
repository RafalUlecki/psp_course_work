import { parseJsonObject } from "psp_course_work/shared/http/parseJsonObject";

import { extensionClientHeaderRecord } from "./buildExtensionApiHeaders";
import { AUTH_REFRESH_API_PATH } from "psp_course_work/shared/api/paths";
import type {
  RefreshAuthSessionProps,
  RefreshAuthSessionResult,
} from "./types/refreshAuthSession";

interface RefreshJsonBody {
  token?: string;
  refreshToken?: string;
  accessExpiresAt?: string;
}

export const refreshAuthSession = async (
  props: RefreshAuthSessionProps,
): Promise<RefreshAuthSessionResult> => {
  const { apiBase, extensionApiKey, refreshToken, fetchImpl } = props;
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...extensionClientHeaderRecord(extensionApiKey),
  };

  let response: Response;

  try {
    response = await fetchImpl(`${apiBase}${AUTH_REFRESH_API_PATH}`, {
      method: "POST",
      headers,
      body: JSON.stringify({ refreshToken }),
    });
  } catch {
    return { ok: false };
  }

  if (response.status !== 200) {
    return { ok: false };
  }

  const parsed = parseJsonObject<RefreshJsonBody>(await response.text());

  if (
    parsed === null ||
    typeof parsed.token !== "string" ||
    typeof parsed.refreshToken !== "string" ||
    typeof parsed.accessExpiresAt !== "string"
  ) {
    return { ok: false };
  }

  return {
    ok: true,
    accessToken: parsed.token,
    refreshToken: parsed.refreshToken,
    accessExpiresAt: parsed.accessExpiresAt,
  };
};