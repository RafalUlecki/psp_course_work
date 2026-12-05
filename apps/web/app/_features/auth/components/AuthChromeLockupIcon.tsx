import type { ReactElement } from "react";
import { HOVERATE_MASCOT_3D_MIN_SIZE_PX } from "psp_course_work/shared/design/hoverateMascot3d";

import { HoverateMascot3d } from "../../../_app/components/HoverateMascot3d";

const LOCKUP_ICON_SIZE_PX = HOVERATE_MASCOT_3D_MIN_SIZE_PX;

export const AuthChromeLockupIcon = (): ReactElement => (
  <HoverateMascot3d sizePx={LOCKUP_ICON_SIZE_PX} />
);