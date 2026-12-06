import { AUTH_SUCCESS_PATH } from "../constants";
import { pickAuthFlowSearchParams } from "./pickAuthFlowSearchParams";

interface BuildAuthSuccessPathProps {
  searchParams: URLSearchParams;
}

export const buildAuthSuccessPath = (
  props: BuildAuthSuccessPathProps,
): string => {
  const picked = pickAuthFlowSearchParams({
    searchParams: props.searchParams,
  });
  const query = picked.toString();
  return query.length > 0
    ? `${AUTH_SUCCESS_PATH}?${query}`
    : AUTH_SUCCESS_PATH;
};