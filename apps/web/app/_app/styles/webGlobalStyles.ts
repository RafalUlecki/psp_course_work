"use client";

import { createGlobalStyle } from "styled-components";

export const WebGlobalStyle = createGlobalStyle`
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