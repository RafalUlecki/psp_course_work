import { WATCHLIST_PATH } from "../../watchlist/constants";
import { AuthFlowQueryParam } from "./authFlowQueryParam";
import { buildAuthSuccessPath } from "./buildAuthSuccessPath";
import { isExtensionAuthFlow } from "./isExtensionAuthFlow";
import { isSafeInternalReturnPath } from "./isSafeInternalReturnPath";

interface ResolvePostLoginPathProps {
  searchParams: URLSearchParams;
}

export const resolvePostLoginPath = (
  props: ResolvePostLoginPathProps,
): string => {
  const { searchParams } = props;
  const next = searchParams.get(AuthFlowQueryParam.next);

  if (next !== null && isSafeInternalReturnPath(next)) {
    return next;
  }

  if (isExtensionAuthFlow(searchParams.get(AuthFlowQueryParam.ext))) {
    return buildAuthSuccessPath({ searchParams });
  }

  return WATCHLIST_PATH;
};