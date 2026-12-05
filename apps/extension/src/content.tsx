import {
  bootstrapLineHover,
  scheduleLineHoverBootstrap,
} from "./components/lineHover/bootstrapLineHover";
import { OVERLAY_RESTORE_INTERVAL_MS } from "./lib/genericProp/constants/genericPropConstants";

scheduleLineHoverBootstrap();

window.setInterval(() => {
  bootstrapLineHover();
}, OVERLAY_RESTORE_INTERVAL_MS);