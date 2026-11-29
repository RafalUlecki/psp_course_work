import { buildAuthSuccessPath } from "./buildAuthSuccessPath";

interface GetSignInRedirectTargetProps {
  hasStoredToken: boolean;
  searchParams: URLSearchParams;
}

export const getSignInRedirectTarget = (
  props: GetSignInRedirectTargetProps,
): string | null => {
  const { hasStoredToken, searchParams } = props;

  if (!hasStoredToken) {
    return null;
  }

  return buildAuthSuccessPath({ searchParams });
};