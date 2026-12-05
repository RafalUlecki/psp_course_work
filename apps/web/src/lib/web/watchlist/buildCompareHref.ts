import { CompareQueryParam } from "../../domains/compare/query/compareQueryParam";
import {
  COMPARE_DEMO_LAST_N_QUERY,
  COMPARE_DEMO_LINE_QUERY,
  COMPARE_DEMO_STAT,
} from "../compare/demoDefaults";

interface BuildCompareHrefProps {
  playerId: number;
}

export const buildCompareHref = (props: BuildCompareHrefProps): string => {
  const params = new URLSearchParams({
    [CompareQueryParam.playerIdA]: String(props.playerId),
    [CompareQueryParam.stat]: COMPARE_DEMO_STAT,
    [CompareQueryParam.line]: COMPARE_DEMO_LINE_QUERY,
    [CompareQueryParam.lastN]: COMPARE_DEMO_LAST_N_QUERY,
  });

  return `/compare?${params.toString()}`;
};