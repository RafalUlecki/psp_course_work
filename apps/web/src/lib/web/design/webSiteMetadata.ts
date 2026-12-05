import { HOVERATE_DISPLAY_NAME } from "hoverate/shared/brand/displayName";
import type { Metadata } from "next";

export const webSiteMetadata: Metadata = {
  title: {
    default: HOVERATE_DISPLAY_NAME,
    template: `%s | ${HOVERATE_DISPLAY_NAME}`,
  },
  description:
    "NBA player prop hit rates from historical game logs — web dashboard and browser extension.",
  applicationName: HOVERATE_DISPLAY_NAME,
  icons: {
    icon: [
      { url: "/icon.svg", type: "image/svg+xml" },
      { url: "/favicon.ico", sizes: "any" },
    ],
    apple: [{ url: "/apple-icon.png", sizes: "512x512", type: "image/png" }],
  },
};