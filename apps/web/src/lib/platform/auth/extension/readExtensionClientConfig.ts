import {
  EXTENSION_ALLOWED_ORIGINS_ENV,
  EXTENSION_API_KEY_ENV,
} from "../constants";
import { parseExtensionAllowedOrigins } from "./parseExtensionAllowedOrigins";
import type { ExtensionClientConfig } from "./types/requireExtensionClient";

export const readExtensionClientConfig = (): ExtensionClientConfig => {
  const rawKey = process.env[EXTENSION_API_KEY_ENV];
  const extensionApiKey =
    rawKey === undefined ? "" : rawKey.trim();

  return {
    extensionApiKey,
    allowedOrigins: parseExtensionAllowedOrigins({
      raw: process.env[EXTENSION_ALLOWED_ORIGINS_ENV],
    }),
  };
};