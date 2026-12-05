import { AuthFlowQueryParam } from "./authFlowQueryParam";

interface ReadAuthFlowQueryParamsProps {
  searchParams: URLSearchParams;
}

export interface AuthFlowQueryParams {
  ext: string | null;
  state: string | null;
  extId: string | null;
  next: string | null;
}

export const readAuthFlowQueryParams = (
  props: ReadAuthFlowQueryParamsProps,
): AuthFlowQueryParams => {
  const { searchParams } = props;

  return {
    ext: searchParams.get(AuthFlowQueryParam.ext),
    state: searchParams.get(AuthFlowQueryParam.state),
    extId: searchParams.get(AuthFlowQueryParam.extId),
    next: searchParams.get(AuthFlowQueryParam.next),
  };
};