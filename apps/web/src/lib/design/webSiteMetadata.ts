import type { Metadata } from "next";

export const webSiteMetadata: Metadata = {
  title: {
    default: "PropHover",
    template: "%s | PropHover",
  },
  description:
    "NBA player prop hit rates from historical game logs — web dashboard and browser extension.",
  applicationName: "PropHover",
  icons: {
    icon: [
      { url: "/icon.svg", type: "image/svg+xml" },
      { url: "/favicon.ico", sizes: "any" },
    ],
    apple: [{ url: "/apple-icon.png", sizes: "512x512", type: "image/png" }],
  },
};