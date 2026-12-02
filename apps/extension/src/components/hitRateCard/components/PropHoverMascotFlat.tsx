import type { ReactElement } from "react";

import { MascotSvg } from "./PropHoverMascotFlatSvg";

interface PropHoverMascotFlatProps {
  sizePx: number;
}

export const PropHoverMascotFlat = (
  props: PropHoverMascotFlatProps,
): ReactElement => {
  const { sizePx } = props;

  return (
    <MascotSvg
      width={sizePx}
      height={sizePx}
      aria-hidden="true"
      focusable="false"
    />
  );
};