import {
  prophoverTheme,
  type ProphoverTheme,
} from "psp_course_work/shared/design/theme";
import { designTokens } from "psp_course_work/shared/design/tokens";

/** Theme for the web app: next/font CSS variables with token fallbacks. */
export const createWebTheme = (): ProphoverTheme => ({
  ...prophoverTheme,
  fontSans: `var(--ph-font-sans), ${designTokens.typography.fontSans}`,
  fontDisplay: `var(--ph-font-display), ${designTokens.typography.fontDisplay}`,
  fontMono: `var(--ph-font-mono), ${designTokens.typography.fontMono}`,
});