import { detectPointsPropRow } from "./detectPropRows";
import type { ResolvePropRowFromPointerTargetProps } from "./types/resolvePropRowFromPointerTarget";

export const resolvePropRowFromPointerTarget = (
  props: ResolvePropRowFromPointerTargetProps,
): HTMLElement | null => {
  const { target, playersByNormalizedName } = props;

  if (!(target instanceof Element)) {
    return null;
  }

  let element: Element | null = target;

  while (element !== null && element !== document.body) {
    if (element instanceof HTMLElement) {
      const prop = detectPointsPropRow({
        row: element,
        playersByNormalizedName,
      });

      if (prop !== null) {
        return element;
      }
    }

    element = element.parentElement;
  }

  return null;
};