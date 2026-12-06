import { browserAuthAccessExpiresHandoffStorage } from "../storage/browserAuthAccessExpiresHandoffStorage";
import { browserAuthRefreshHandoffStorage } from "../storage/browserAuthRefreshHandoffStorage";
import { browserAuthTokenStorage } from "../storage/browserAuthTokenStorage";
import { completeExtensionSignInHandoff } from "../handoff/completeExtensionSignInHandoff";
import { AuthFlowQueryParam } from "../navigation/authFlowQueryParam";
import { isExtensionAuthFlow } from "../navigation/isExtensionAuthFlow";
import { markExtensionHandoffComplete } from "../storage/extensionHandoffSessionStorage";
import type { ChromeRuntime } from "../types/chromeRuntime";

export interface FinishWebAuthSessionProps {
  flowSearchParams: URLSearchParams;
  token: string;
  refreshToken: string;
  accessExpiresAt: string;
  chromeRuntime: ChromeRuntime | null;
}

export const finishWebAuthSession = async (
  props: FinishWebAuthSessionProps,
): Promise<void> => {
  const {
    flowSearchParams,
    token,
    refreshToken,
    accessExpiresAt,
    chromeRuntime,
  } = props;

  browserAuthTokenStorage.writeToken(token);

  if (!isExtensionAuthFlow(flowSearchParams.get(AuthFlowQueryParam.ext))) {
    return;
  }

  browserAuthRefreshHandoffStorage.writeRefreshToken(refreshToken);
  browserAuthAccessExpiresHandoffStorage.writeAccessExpiresAt(accessExpiresAt);

  const handoff = await completeExtensionSignInHandoff({
    searchParams: flowSearchParams,
    token,
    refreshToken,
    accessExpiresAt,
    chromeRuntime,
  });

  browserAuthRefreshHandoffStorage.clearRefreshToken();
  browserAuthAccessExpiresHandoffStorage.clearAccessExpiresAt();

  if (handoff.handoff?.ok === true) {
    markExtensionHandoffComplete();
  }
};