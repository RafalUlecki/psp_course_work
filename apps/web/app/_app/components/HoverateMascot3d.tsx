import type { ReactElement } from "react";
import styled from "styled-components";

import {
  HOVERATE_MASCOT_3D_ASPECT_RATIO,
  HOVERATE_MASCOT_3D_WEB_SRC,
} from "psp_course_work/shared/design/hoverateMascot3d";

interface HoverateMascot3dProps {
  sizePx: number;
}

const MascotImage = styled.img<{ $widthPx: number; $heightPx: number }>`
  width: ${(props) => props.$widthPx}px;
  height: ${(props) => props.$heightPx}px;
  object-fit: contain;
  flex-shrink: 0;
`;

export const HoverateMascot3d = (
  props: HoverateMascot3dProps,
): ReactElement => {
  const { sizePx } = props;
  const widthPx = sizePx;
  const heightPx = Math.round(sizePx / HOVERATE_MASCOT_3D_ASPECT_RATIO);

  return (
    <MascotImage
      src={HOVERATE_MASCOT_3D_WEB_SRC}
      alt=""
      aria-hidden="true"
      draggable={false}
      $widthPx={widthPx}
      $heightPx={heightPx}
    />
  );
};