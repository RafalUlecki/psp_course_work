import { OVERLAY_HOST_ATTR } from "../../lib/genericProp/constants/genericPropConstants";

import { startLineHover } from "./startLineHover";

const hasOverlayHost = (): boolean =>
  document.querySelector(`[${OVERLAY_HOST_ATTR}]`) !== null;

export const bootstrapLineHover = (): void => {
  if (document.body === null) {
    return;
  }

  if (hasOverlayHost()) {
    return;
  }

  try {
    startLineHover();
    console.info("[Hoverate] hover overlay mounted on", window.location.href);
  } catch (error) {
    console.error("[Hoverate] failed to mount hover overlay", error);
  }
};

const watchForBody = (onBody: () => void): void => {
  if (document.body !== null) {
    onBody();
    return;
  }

  const root = document.documentElement;

  let observer: MutationObserver | null = null;

  const tryBody = (): void => {
    if (document.body === null) {
      return;
    }

    observer?.disconnect();
    document.removeEventListener("DOMContentLoaded", tryBody);
    onBody();
  };

  document.addEventListener("DOMContentLoaded", tryBody, { once: true });

  if (root === null) {
    return;
  }

  observer = new MutationObserver(tryBody);
  observer.observe(root, { childList: true });
};

export const scheduleLineHoverBootstrap = (): void => {
  watchForBody(() => {
    window.setTimeout(() => {
      bootstrapLineHover();
    }, 0);
  });
};