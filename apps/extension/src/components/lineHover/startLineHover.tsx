import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createRoot } from "react-dom/client";
import { hoverateTheme } from "hoverate/shared/design/theme";
import { StyleSheetManager, ThemeProvider } from "styled-components";

import { createOverlayMount } from "./createOverlayMount";
import { LineHoverRoot } from "./LineHoverRoot";

const queryClient = new QueryClient();

export const startLineHover = (): void => {
  const { overlayHost, styleTarget, mountElement } = createOverlayMount();

  createRoot(mountElement).render(
    <QueryClientProvider client={queryClient}>
      <StyleSheetManager target={styleTarget}>
        <ThemeProvider theme={hoverateTheme}>
          <LineHoverRoot overlayHost={overlayHost} />
        </ThemeProvider>
      </StyleSheetManager>
    </QueryClientProvider>,
  );
};
