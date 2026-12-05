"use client";

import { createGlobalStyle } from "styled-components";

import { webFontVariableClassName } from "../fonts/webFonts";

export const WebGlobalStyle = createGlobalStyle`
  html.${webFontVariableClassName} {
    --ph-font-sans: "Inter";
    --ph-font-display: "Space Grotesk";
    --ph-font-mono: "JetBrains Mono";
  }

  body {
    margin: 0;
    font-family: ${(props) => props.theme.fontSans};
    color: ${(props) => props.theme.foreground};
    background: ${(props) => props.theme.background};
    -webkit-font-smoothing: antialiased;
  }

  code,
  pre,
  kbd,
  samp {
    font-family: ${(props) => props.theme.fontMono};
  }
`;