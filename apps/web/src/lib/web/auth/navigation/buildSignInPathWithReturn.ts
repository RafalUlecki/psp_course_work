import { AUTH_SIGN_IN_PATH } from "../constants";
import { isSafeInternalReturnPath } from "./isSafeInternalReturnPath";

interface BuildSignInPathWithReturnProps {
  returnPath: string;
}

export const buildSignInPathWithReturn = (
  props: BuildSignInPathWithReturnProps,
): string => {
  const { returnPath } = props;

  if (!isSafeInternalReturnPath(returnPath)) {
    return AUTH_SIGN_IN_PATH;
  }

  const params = new URLSearchParams({ next: returnPath });
  return `${AUTH_SIGN_IN_PATH}?${params.toString()}`;
};