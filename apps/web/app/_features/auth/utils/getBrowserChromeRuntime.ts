import type { ChromeNamespace, ChromeRuntime } from "@/src/lib/authWeb/types/chromeRuntime";

interface WindowWithChrome extends Window {
  chrome?: ChromeNamespace;
}

export const getBrowserChromeRuntime = (): ChromeRuntime | null => {
  if (typeof window === "undefined") {
    return null;
  }

  const chromeNamespace = (window as WindowWithChrome).chrome;

  if (chromeNamespace?.runtime === undefined) {
    return null;
  }

  return chromeNamespace.runtime;
};