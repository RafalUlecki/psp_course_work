import {
  hoverateTheme,
  type HoverateTheme,
} from "hoverate/shared/design/theme";
import { designTokens } from "hoverate/shared/design/tokens";

/** Theme for the web app: web font CSS variables with token fallbacks. */
export const createWebTheme = (): HoverateTheme => ({
  ...hoverateTheme,
  fontSans: `var(--ph-font-sans), ${designTokens.typography.fontSans}`,
  fontDisplay: `var(--ph-font-display), ${designTokens.typography.fontDisplay}`,
  fontMono: `var(--ph-font-mono), ${designTokens.typography.fontMono}`,
});