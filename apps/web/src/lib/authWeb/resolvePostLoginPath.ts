import { buildAuthSuccessPath } from "./buildAuthSuccessPath";
import { isSafeInternalReturnPath } from "./isSafeInternalReturnPath";

interface ResolvePostLoginPathProps {
  searchParams: URLSearchParams;
}

export const resolvePostLoginPath = (
  props: ResolvePostLoginPathProps,
): string => {
  const next = props.searchParams.get("next");

  if (next !== null && isSafeInternalReturnPath(next)) {
    return next;
  }

  return buildAuthSuccessPath({ searchParams: props.searchParams });
};