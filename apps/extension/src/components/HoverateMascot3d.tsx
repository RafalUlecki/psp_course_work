import type { ReactElement } from "react";

import { HOVERATE_MASCOT_3D_ASPECT_RATIO } from "psp_course_work/shared/design/hoverateMascot3d";

const mascot3dSrc = new URL(
  "../../public/brand/mascot-3d-512.png",
  import.meta.url,
).href;

interface HoverateMascot3dProps {
  sizePx: number;
}

export const HoverateMascot3d = (
  props: HoverateMascot3dProps,
): ReactElement => {
  const { sizePx } = props;
  const widthPx = sizePx;
  const heightPx = Math.round(sizePx / HOVERATE_MASCOT_3D_ASPECT_RATIO);

  return (
    <img
      src={mascot3dSrc}
      alt=""
      aria-hidden="true"
      draggable={false}
      width={widthPx}
      height={heightPx}
      style={{
        width: widthPx,
        height: heightPx,
        objectFit: "contain",
        flexShrink: 0,
      }}
    />
  );
};