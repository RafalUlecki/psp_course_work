import { designTokens } from "psp_course_work/shared/design/tokens";

/** Auth screens — re-uses shared brand tokens (guide p.14). */
export const authBrandTokens = {
  ink: designTokens.colors.foreground,
  paper: designTokens.colors.paper,
  muted: designTokens.colors.mutedForeground,
  border: designTokens.colors.border,
  lime: designTokens.colors.success,
  error: designTokens.colors.destructive,
  errorRing: "rgba(255, 77, 79, 0.35)",
  focusRing: "rgba(11, 11, 12, 0.2)",
  columnWidthPx: 380,
  mascotSizePx: 72,
  navHeightPx: 56,
} as const;