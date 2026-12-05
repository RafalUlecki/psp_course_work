import { parseAuthTokenPairJson } from "psp_course_work/shared/auth/parseAuthTokenPairJson";
import type { AuthTokenPairJsonFields } from "psp_course_work/shared/auth/parseAuthTokenPairJson";
import { parseJsonObject } from "psp_course_work/shared/http/parseJsonObject";
import { okFailureBare, okSuccess } from "psp_course_work/shared/result/okResult";

import { extensionClientHeaderRecord } from "./buildExtensionApiHeaders";
import { AUTH_REFRESH_API_PATH } from "psp_course_work/shared/api/paths";
import type {
  RefreshAuthSessionProps,
  RefreshAuthSessionResult,
} from "./types/refreshAuthSession";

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
    return okFailureBare();
  }

  if (response.status !== 200) {
    return okFailureBare();
  }

  const json = parseJsonObject<AuthTokenPairJsonFields>(await response.text());
  const pair = parseAuthTokenPairJson(json);

  if (!pair.ok) {
    return okFailureBare();
  }

  return okSuccess({
    accessToken: pair.token,
    refreshToken: pair.refreshToken,
    accessExpiresAt: pair.accessExpiresAt,
  });
};