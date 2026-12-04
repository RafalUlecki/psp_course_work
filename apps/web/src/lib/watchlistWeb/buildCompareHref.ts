import { CompareQueryParam } from "../compare/query/compareQueryParam";

interface BuildCompareHrefProps {
  playerId: number;
}

export const buildCompareHref = (props: BuildCompareHrefProps): string => {
  const params = new URLSearchParams({
    [CompareQueryParam.playerIdA]: String(props.playerId),
    [CompareQueryParam.stat]: "pts",
    [CompareQueryParam.line]: "24.5",
    [CompareQueryParam.lastN]: "10",
  });

  return `/compare?${params.toString()}`;
};