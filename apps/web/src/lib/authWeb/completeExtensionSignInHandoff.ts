import { isExtensionAuthFlow } from "./isExtensionAuthFlow";
import { resolveAuthHandoff } from "./resolveAuthHandoff";
import type { ChromeRuntime } from "./types/chromeRuntime";
import type { ResolveAuthHandoffResult } from "./resolveAuthHandoff";

interface CompleteExtensionSignInHandoffProps {
  searchParams: URLSearchParams;
  token: string;
  refreshToken: string | null;
  accessExpiresAt: string | null;
  chromeRuntime: ChromeRuntime | null;
}

export const completeExtensionSignInHandoff = (
  props: CompleteExtensionSignInHandoffProps,
): Promise<ResolveAuthHandoffResult> => {
  const {
    searchParams,
    token,
    refreshToken,
    accessExpiresAt,
    chromeRuntime,
  } = props;

  if (!isExtensionAuthFlow(searchParams.get("ext"))) {
    return Promise.resolve({ attempted: false, handoff: null });
  }

  return resolveAuthHandoff({
    ext: searchParams.get("ext"),
    state: searchParams.get("state"),
    extIdFromQuery: searchParams.get("extId"),
    fallbackExtensionId: process.env.NEXT_PUBLIC_EXTENSION_ID,
    token,
    refreshToken,
    accessExpiresAt,
    chromeRuntime,
  });
};