import type { ChromeNamespace, ChromeRuntime } from "@/src/lib/web/auth/types/chromeRuntime";

export const getBrowserChromeRuntime = (): ChromeRuntime | null => {
  if (typeof window === "undefined") {
    return null;
  }

  const chromeNamespace = (window as Window & { chrome?: ChromeNamespace }).chrome;

  if (chromeNamespace?.runtime === undefined) {
    return null;
  }

  return chromeNamespace.runtime;
};