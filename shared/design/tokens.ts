/** PropHover / Hoverate brand tokens (guide p.14). Hex is source of truth. */
export const designTokens = {
  colors: {
    background: "#FFFFFF",
    foreground: "#0B0B0C",
    muted: "#F4F4F5",
    mutedForeground: "#52525B",
    border: "#E4E4E7",
    /** Game log row separators (brand guide p.15). */
    gameLogRowDivider: "#EDEDF0",
    primary: "#0B0B0C",
    success: "#C6FF3D",
    destructive: "#FF4D4F",
    star: "hsl(45 93% 47%)",
    starHover: "hsl(45 93% 40%)",
    paper: "#FFFFFF",
    /** Footer / secondary mono labels (brand guide Graphite). */
    graphite: "#52525B",
    /** Stale-data warning pill (brand guide p.19). */
    staleWarningFill: "#FFF1C2",
    staleWarningBorder: "#E5C35A",
  },
  radius: {
    card: "12px",
    pill: "999px",
  },
  shadow: {
    card: "0 12px 32px rgba(11, 11, 12, 0.12)",
  },
  spacing: {
    xs: "4px",
    sm: "8px",
    md: "12px",
    lg: "16px",
  },
  typography: {
    fontSans:
      'Inter, system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
    fontDisplay:
      '"Space Grotesk", system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
    fontMono:
      '"JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, Consolas, monospace',
    playerName: {
      size: "15px",
      weight: 600,
    },
    propMeta: {
      size: "12.5px",
      weight: 500,
    },
    hitRate: {
      size: "44px",
      weight: 800,
    },
    toggleLabel: {
      size: "12px",
      weight: 550,
    },
    bodySm: {
      size: "12px",
      weight: 500,
    },
    lastUpdatedFooter: {
      size: "11.5px",
      weight: 500,
    },
  },
  cardWidthPx: 320,
  mascotSignInPx: 56,
} as const;

/** Hit-rate badge fill thresholds (percent, inclusive). */
export const HIT_RATE_THRESHOLD_HIGH = 60;
export const HIT_RATE_THRESHOLD_LOW = 40;