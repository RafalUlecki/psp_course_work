import { buildSignInPathWithReturn } from "./buildSignInPathWithReturn";
import { browserAuthTokenStorage } from "../storage/browserAuthTokenStorage";
import type { AuthTokenStorage } from "../storage/types/authTokenStorage";

interface SignInAfterUnauthorizedProps {
  returnPath: string;
  tokenStorage?: AuthTokenStorage;
}

export const signInAfterUnauthorized = (
  props: SignInAfterUnauthorizedProps,
): string => {
  const { returnPath, tokenStorage = browserAuthTokenStorage } = props;
  tokenStorage.clearToken();
  return buildSignInPathWithReturn({ returnPath });
};