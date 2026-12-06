import { CHROME_EXTENSION_ID_PATTERN } from "../constants";

export const isValidChromeExtensionId = (extensionId: string): boolean =>
  CHROME_EXTENSION_ID_PATTERN.test(extensionId);