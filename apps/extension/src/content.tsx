import {
  bootstrapGenericPropHover,
  scheduleGenericPropHoverBootstrap,
} from "./components/genericPropHover/bootstrapGenericPropHover";
import { OVERLAY_RESTORE_INTERVAL_MS } from "./lib/genericProp/constants/genericPropConstants";

scheduleGenericPropHoverBootstrap();

window.setInterval(() => {
  bootstrapGenericPropHover();
}, OVERLAY_RESTORE_INTERVAL_MS);