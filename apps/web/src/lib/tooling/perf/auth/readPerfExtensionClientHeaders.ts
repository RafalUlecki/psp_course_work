import { readExtensionClientConfig } from "../../../platform/auth/extension/readExtensionClientConfig";
import {
  HOVERATE_EXTENSION_KEY_HEADER,
  HOVERATE_EXTENSION_ORIGIN_HEADER,
} from "hoverate/shared/http/extensionHeaders";

import { PERF_EXTENSION_CLIENT_CONFIG_ERROR } from "../errors";

export interface ReadPerfExtensionClientHeadersSuccess {
  ok: true;
  headers: Record<string, string>;
}

export interface ReadPerfExtensionClientHeadersFailure {
  ok: false;
  error: string;
}

export type ReadPerfExtensionClientHeadersResult =
  | ReadPerfExtensionClientHeadersSuccess
  | ReadPerfExtensionClientHeadersFailure;

const resolvePerfExtensionOrigin = (props: {
  allowedOrigins: readonly string[];
  overrideRaw: string | undefined;
}): string | null => {
  const { allowedOrigins, overrideRaw } = props;
  const override = overrideRaw?.trim() ?? "";

  if (override.length > 0) {
    return allowedOrigins.includes(override) ? override : null;
  }

  return allowedOrigins[0] ?? null;
};

export const readPerfExtensionClientHeaders = (props: {
  env?: {
    PERF_EXTENSION_ORIGIN?: string;
  };
}): ReadPerfExtensionClientHeadersResult => {
  const config = readExtensionClientConfig();
  const origin = resolvePerfExtensionOrigin({
    allowedOrigins: config.allowedOrigins,
    overrideRaw: props.env?.PERF_EXTENSION_ORIGIN,
  });

  if (config.extensionApiKey === "" || origin === null) {
    return { ok: false, error: PERF_EXTENSION_CLIENT_CONFIG_ERROR };
  }

  return {
    ok: true,
    headers: {
      [HOVERATE_EXTENSION_KEY_HEADER]: config.extensionApiKey,
      [HOVERATE_EXTENSION_ORIGIN_HEADER]: origin,
    },
  };
};