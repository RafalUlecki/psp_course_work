import { AuthFlowQueryParam } from "./authFlowQueryParam";

interface PickAuthFlowSearchParamsProps {
  searchParams: URLSearchParams;
}

export const pickAuthFlowSearchParams = (
  props: PickAuthFlowSearchParamsProps,
): URLSearchParams => {
  const { searchParams } = props;
  const next = new URLSearchParams();
  const ext = searchParams.get(AuthFlowQueryParam.ext);
  const state = searchParams.get(AuthFlowQueryParam.state);
  const extId = searchParams.get(AuthFlowQueryParam.extId);

  if (ext !== null) {
    next.set(AuthFlowQueryParam.ext, ext);
  }
  if (state !== null) {
    next.set(AuthFlowQueryParam.state, state);
  }
  if (extId !== null) {
    next.set(AuthFlowQueryParam.extId, extId);
  }

  return next;
};