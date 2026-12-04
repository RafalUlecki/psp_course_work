import { designTokens } from "./tokens";

export interface ProphoverTheme {
  background: string;
  foreground: string;
  muted: string;
  mutedForeground: string;
  border: string;
  gameLogRowDivider: string;
  primary: string;
  success: string;
  destructive: string;
  star: string;
  starHover: string;
  paper: string;
  graphite: string;
  staleWarningFill: string;
  staleWarningBorder: string;
  radius: string;
  radiusPill: string;
  shadowCard: string;
  fontSans: string;
  fontDisplay: string;
  fontMono: string;
  cardWidth: string;
  spacingXs: string;
  spacingSm: string;
  spacingMd: string;
  spacingLg: string;
}

export const prophoverTheme: ProphoverTheme = {
  background: designTokens.colors.background,
  foreground: designTokens.colors.foreground,
  muted: designTokens.colors.muted,
  mutedForeground: designTokens.colors.mutedForeground,
  border: designTokens.colors.border,
  gameLogRowDivider: designTokens.colors.gameLogRowDivider,
  primary: designTokens.colors.primary,
  success: designTokens.colors.success,
  destructive: designTokens.colors.destructive,
  star: designTokens.colors.star,
  starHover: designTokens.colors.starHover,
  paper: designTokens.colors.paper,
  graphite: designTokens.colors.graphite,
  staleWarningFill: designTokens.colors.staleWarningFill,
  staleWarningBorder: designTokens.colors.staleWarningBorder,
  radius: designTokens.radius.card,
  radiusPill: designTokens.radius.pill,
  shadowCard: designTokens.shadow.card,
  fontSans: designTokens.typography.fontSans,
  fontDisplay: designTokens.typography.fontDisplay,
  fontMono: designTokens.typography.fontMono,
  cardWidth: `${designTokens.cardWidthPx}px`,
  spacingXs: designTokens.spacing.xs,
  spacingSm: designTokens.spacing.sm,
  spacingMd: designTokens.spacing.md,
  spacingLg: designTokens.spacing.lg,
};