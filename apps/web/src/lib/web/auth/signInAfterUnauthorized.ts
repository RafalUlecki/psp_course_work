import { buildSignInPathWithReturn } from "./buildSignInPathWithReturn";
import { browserAuthTokenStorage } from "./browserAuthTokenStorage";
import type { AuthTokenStorage } from "./types/authTokenStorage";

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