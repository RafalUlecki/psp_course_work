import { parseAuthTokenPairJson } from "hoverate/shared/auth/parseAuthTokenPairJson";
import type { AuthTokenPairJsonFields } from "hoverate/shared/auth/parseAuthTokenPairJson";
import { parseJsonObject } from "hoverate/shared/http/parseJsonObject";
import { okFailureBare, okSuccess } from "hoverate/shared/result/okResult";

import { extensionClientHeaderRecord } from "../http/buildExtensionApiHeaders";
import { REFRESH_API_PATH } from "hoverate/shared/api/paths";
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
    response = await fetchImpl(`${apiBase}${REFRESH_API_PATH}`, {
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