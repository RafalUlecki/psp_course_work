const EXTENSION_HANDOFF_COMPLETE_KEY = "prophoverExtensionHandoffComplete";

export const markExtensionHandoffComplete = (): void => {
  if (typeof window === "undefined") {
    return;
  }
  window.sessionStorage.setItem(EXTENSION_HANDOFF_COMPLETE_KEY, "1");
};

export const readExtensionHandoffComplete = (): boolean => {
  if (typeof window === "undefined") {
    return false;
  }
  return window.sessionStorage.getItem(EXTENSION_HANDOFF_COMPLETE_KEY) === "1";
};

export const clearExtensionHandoffComplete = (): void => {
  if (typeof window === "undefined") {
    return;
  }
  window.sessionStorage.removeItem(EXTENSION_HANDOFF_COMPLETE_KEY);
};