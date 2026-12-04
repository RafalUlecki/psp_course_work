import { AUTH_REFRESH_API_PATH } from "./constants";
import type {
  RefreshAuthSessionProps,
  RefreshAuthSessionResult,
} from "./types/refreshAuthSession";

const PROPHOVER_EXTENSION_KEY_HEADER = "X-PropHover-Key";

interface RefreshJsonBody {
  token?: string;
  refreshToken?: string;
  accessExpiresAt?: string;
}

const parseRefreshJson = (text: string): RefreshJsonBody | null => {
  try {
    const value: RefreshJsonBody = JSON.parse(text);
    if (value === null || typeof value !== "object" || Array.isArray(value)) {
      return null;
    }
    return value;
  } catch {
    return null;
  }
};

export const refreshAuthSession = async (
  props: RefreshAuthSessionProps,
): Promise<RefreshAuthSessionResult> => {
  const { apiBase, extensionApiKey, refreshToken, fetchImpl } = props;
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };

  if (extensionApiKey.length > 0) {
    headers[PROPHOVER_EXTENSION_KEY_HEADER] = extensionApiKey;
  }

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

  const parsed = parseRefreshJson(await response.text());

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