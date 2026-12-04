import { Inter, JetBrains_Mono, Space_Grotesk } from "next/font/google";

/** CSS variables consumed by `createWebTheme` and global web styles. */
export const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
  variable: "--ph-font-sans",
});

export const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
  variable: "--ph-font-display",
});

export const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
  variable: "--ph-font-mono",
});

export const webFontVariableClassName = [
  inter.variable,
  spaceGrotesk.variable,
  jetbrainsMono.variable,
].join(" ");