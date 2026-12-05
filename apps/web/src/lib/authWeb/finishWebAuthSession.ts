import { browserAuthAccessExpiresHandoffStorage } from "./browserAuthAccessExpiresHandoffStorage";
import { browserAuthRefreshHandoffStorage } from "./browserAuthRefreshHandoffStorage";
import { browserAuthTokenStorage } from "./browserAuthTokenStorage";
import { completeExtensionSignInHandoff } from "./completeExtensionSignInHandoff";
import { AuthFlowQueryParam } from "./authFlowQueryParam";
import { isExtensionAuthFlow } from "./isExtensionAuthFlow";
import { markExtensionHandoffComplete } from "./extensionHandoffSessionStorage";
import type { ChromeRuntime } from "./types/chromeRuntime";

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