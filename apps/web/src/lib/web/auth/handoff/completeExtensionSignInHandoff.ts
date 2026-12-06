import { isExtensionAuthFlow } from "../navigation/isExtensionAuthFlow";
import { readAuthFlowQueryParams } from "../navigation/readAuthFlowQueryParams";
import { resolveAuthHandoff } from "./resolveAuthHandoff";
import type { ChromeRuntime } from "../../types/chromeRuntime";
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

  const flowParams = readAuthFlowQueryParams({ searchParams });

  if (!isExtensionAuthFlow(flowParams.ext)) {
    return Promise.resolve({ attempted: false, handoff: null });
  }

  return resolveAuthHandoff({
    ext: flowParams.ext,
    state: flowParams.state,
    extIdFromQuery: flowParams.extId,
    fallbackExtensionId: process.env.NEXT_PUBLIC_EXTENSION_ID,
    token,
    refreshToken,
    accessExpiresAt,
    chromeRuntime,
  });
};