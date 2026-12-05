import {
  SCAN_DEBOUNCE_MS,
} from "../../lib/genericProp/constants/genericPropConstants";
import {
  detectPointsPropRow,
  isTabSelectionMutationTarget,
} from "../../lib/genericProp/detectPropRows";
import { loadPlayerNameMap } from "../../lib/genericProp/playerNameMap";
import { resolvePropRowFromPointerTarget } from "../../lib/genericProp/resolvePropRowFromPointerTarget";
import type {
  AttachPropRowScanProps,
  MutationRequestsRescanProps,
} from "./types/genericPropHover";

const MUTATION_ATTRIBUTE_FILTER = [
  "aria-selected",
  "aria-current",
  "aria-pressed",
  "class",
] as const;

const mutationRequestsRescan = (
  props: MutationRequestsRescanProps,
): boolean => {
  const { mutation, overlayHost } = props;

  if (overlayHost.contains(mutation.target)) {
    return false;
  }

  if (mutation.type === "attributes") {
    return (
      mutation.target instanceof Element &&
      isTabSelectionMutationTarget(mutation.target)
    );
  }

  return mutation.addedNodes.length > 0;
};

export const attachPropRowScan = (
  props: AttachPropRowScanProps,
): (() => void) => {
  const { overlayHost, hoveringRowRef, showRow, hideCard, cancelHide } = props;

  if (document.body === null) {
    return () => {
      cancelHide();
    };
  }

  const playersByNormalizedName = loadPlayerNameMap();

  const handleMouseOver = (event: MouseEvent): void => {
    const row = resolvePropRowFromPointerTarget({
      target: event.target,
      playersByNormalizedName,
    });

    if (row === null) {
      return;
    }

    const prop = detectPointsPropRow({
      row,
      playersByNormalizedName,
    });

    if (prop === null) {
      return;
    }

    showRow(row, prop);
  };

  const handleMouseOut = (event: MouseEvent): void => {
    const row = resolvePropRowFromPointerTarget({
      target: event.target,
      playersByNormalizedName,
    });

    if (row === null) {
      return;
    }

    const related = event.relatedTarget;

    if (related instanceof Node && row.contains(related)) {
      return;
    }

    hoveringRowRef.current = false;
    hideCard();
  };

  document.body.addEventListener("mouseover", handleMouseOver);
  document.body.addEventListener("mouseout", handleMouseOut);

  let debounceTimer = 0;

  const scheduleDomChangeHide = (): void => {
    window.clearTimeout(debounceTimer);
    debounceTimer = window.setTimeout(() => {
      hoveringRowRef.current = false;
      hideCard();
    }, SCAN_DEBOUNCE_MS);
  };

  const observer = new MutationObserver((mutations) => {
    for (const mutation of mutations) {
      if (mutationRequestsRescan({ mutation, overlayHost })) {
        cancelHide();
        hoveringRowRef.current = false;
        hideCard();
        return;
      }

      if (
        mutation.type === "childList" &&
        mutation.addedNodes.length > 0 &&
        !overlayHost.contains(mutation.target)
      ) {
        scheduleDomChangeHide();
        return;
      }
    }
  });

  observer.observe(document.body, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: [...MUTATION_ATTRIBUTE_FILTER],
  });

  return () => {
    document.body.removeEventListener("mouseover", handleMouseOver);
    document.body.removeEventListener("mouseout", handleMouseOut);
    observer.disconnect();
    window.clearTimeout(debounceTimer);
    cancelHide();
  };
};