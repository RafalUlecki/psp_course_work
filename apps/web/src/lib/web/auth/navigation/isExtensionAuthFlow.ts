import { EXTENSION_FLOW_QUERY_VALUE } from "../constants";

export const isExtensionAuthFlow = (ext: string | null): boolean =>
  ext === EXTENSION_FLOW_QUERY_VALUE;